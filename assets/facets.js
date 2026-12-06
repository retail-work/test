class FacetFiltersForm extends HTMLElement {
  constructor() {
    super();
    this.onActiveFilterClick = this.onActiveFilterClick.bind(this);

    this.debouncedOnSubmit = debounce((event) => {
      this.onSubmitHandler(event);
    }, 500);

    this.bindFormEvents();
  }

  bindFormEvents() {
    try {
      // Lắng nghe sự kiện input và submit trên tất cả các form
      this.querySelectorAll('form').forEach((facetForm) => {
        if (!facetForm.dataset.listenerAdded) {
          facetForm.addEventListener('input', this.debouncedOnSubmit.bind(this));
          facetForm.addEventListener('submit', (event) => {
            event.preventDefault();
            this.onSubmitHandler(event);
          });
          facetForm.dataset.listenerAdded = 'true';
        }
      });

      // Gắn sự kiện cho nút Apply trên mobile
      const applyButton = this.querySelector('.js-apply-price');
      if (applyButton && !applyButton.dataset.listenerAdded) {
        applyButton.addEventListener('click', (event) => {
          event.preventDefault();
          const form = event.target.closest('form');
          if (form) {
            form.dispatchEvent(new Event('submit', { bubbles: true }));
          }
        });
        applyButton.dataset.listenerAdded = 'true';
      }

      const facetWrapper = this.querySelector('#FacetsWrapperDesktop');
      if (facetWrapper && !facetWrapper.dataset.listenerAdded) {
        facetWrapper.addEventListener('keyup', onKeyUpEscape);
        facetWrapper.dataset.listenerAdded = 'true';
      }
    } catch (error) {
      console.error('Error binding form events:', error);
    }
  }

  static setListeners() {
    try {
      const onHistoryChange = (event) => {
        const searchParams = event.state ? event.state.searchParams : FacetFiltersForm.searchParamsInitial;
        if (searchParams === FacetFiltersForm.searchParamsPrev) return;
        FacetFiltersForm.renderPage(searchParams, null, false);
      };
      window.addEventListener('popstate', onHistoryChange);
    } catch (error) {
      console.error('Error setting listeners:', error);
    }
  }

  static toggleActiveFacets(disable = true) {
    try {
      document.querySelectorAll('.js-facet-remove').forEach((element) => {
        element.classList.toggle('disabled', disable);
      });
    } catch (error) {
      console.error('Error toggling active facets:', error);
    }
  }

  static renderPage(searchParams, event, updateURLHash = true) {
    try {
      FacetFiltersForm.searchParamsPrev = searchParams;
      const sections = FacetFiltersForm.getSections();
      const countContainer = document.getElementById('ProductCount');
      const countContainerDesktop = document.getElementById('ProductCountDesktop');
      const productGridContainer = document.getElementById('ProductGridContainer');

      if (productGridContainer) {
        productGridContainer.querySelector('.collection')?.classList.add('loading');
      }
      if (countContainer) countContainer.classList.add('loading');
      if (countContainerDesktop) countContainerDesktop.classList.add('loading');

      sections.forEach((section) => {
        const url = `${window.location.pathname}?section_id=${section.section}&${searchParams}`;
        const filterDataUrl = (element) => element.url === url;

        FacetFiltersForm.filterData.some(filterDataUrl)
          ? FacetFiltersForm.renderSectionFromCache(filterDataUrl, event)
          : FacetFiltersForm.renderSectionFromFetch(url, event);
      });

      // Cập nhật trạng thái PriceRange
      document.querySelectorAll('price-range').forEach((priceRange) => {
        priceRange.updateFromSearchParams(searchParams);
      });

      if (updateURLHash) FacetFiltersForm.updateURLHash(searchParams);

      // Tái khởi tạo sự kiện form sau khi render
      document.querySelectorAll('facet-filters-form').forEach((form) => {
        form.bindFormEvents();
      });
    } catch (error) {
      console.error('Error in renderPage:', error);
    }
  }

  static renderSectionFromFetch(url, event) {
    try {
      fetch(url)
        .then((response) => response.text())
        .then((responseText) => {
          const html = responseText;
          FacetFiltersForm.filterData = [...FacetFiltersForm.filterData, { html, url }];
          FacetFiltersForm.renderFilters(html, event);
          FacetFiltersForm.renderProductGridContainer(html);
          FacetFiltersForm.renderProductCount(html);
          if (typeof initializeScrollAnimationTrigger === 'function') initializeScrollAnimationTrigger(html.innerHTML);
        })
        .catch((error) => console.error('Error fetching section:', error));
    } catch (error) {
      console.error('Error in renderSectionFromFetch:', error);
    }
  }

  static renderSectionFromCache(filterDataUrl, event) {
    try {
      const html = FacetFiltersForm.filterData.find(filterDataUrl).html;
      FacetFiltersForm.renderFilters(html, event);
      FacetFiltersForm.renderProductGridContainer(html);
      FacetFiltersForm.renderProductCount(html);
      if (typeof initializeScrollAnimationTrigger === 'function') initializeScrollAnimationTrigger(html.innerHTML);
    } catch (error) {
      console.error('Error in renderSectionFromCache:', error);
    }
  }

  static renderProductGridContainer(html) {
    try {
      const parsedHTML = new DOMParser().parseFromString(html, 'text/html');
      const productGridContainer = document.getElementById('ProductGridContainer');
      if (productGridContainer) {
        productGridContainer.innerHTML = parsedHTML.getElementById('ProductGridContainer').innerHTML;
        productGridContainer.querySelectorAll('.scroll-trigger').forEach((element) => {
          element.classList.add('scroll-trigger--cancel');
        });
      }
    } catch (error) {
      console.error('Error rendering product grid:', error);
    }
  }

  static renderProductCount(html) {
    try {
      const parsedHTML = new DOMParser().parseFromString(html, 'text/html');
      const count = parsedHTML.getElementById('ProductCount').innerHTML;
      const container = document.getElementById('ProductCount');
      const containerDesktop = document.getElementById('ProductCountDesktop');
      if (container) {
        container.innerHTML = count;
        container.classList.remove('loading');
      }
      if (containerDesktop) {
        containerDesktop.innerHTML = count;
        containerDesktop.classList.remove('loading');
      }
    } catch (error) {
      console.error('Error rendering product count:', error);
    }
  }

  static renderFilters(html, event) {
    try {
      const parsedHTML = new DOMParser().parseFromString(html, 'text/html');
      const facetDetailsElements = parsedHTML.querySelectorAll(
        '#FacetFiltersForm .js-filter, #FacetFiltersFormMobile .js-filter, #FacetFiltersPillsForm .js-filter'
      );
      const matchesIndex = (element) => {
        const jsFilter = event ? event.target.closest('.js-filter') : undefined;
        return jsFilter ? element.dataset.index === jsFilter.dataset.index : false;
      };
      const facetsToRender = Array.from(facetDetailsElements).filter((element) => !matchesIndex(element));
      const countsToRender = Array.from(facetDetailsElements).find(matchesIndex);

      facetsToRender.forEach((element) => {
        const targetElement = document.querySelector(`.js-filter[data-index="${element.dataset.index}"]`);
        if (targetElement) targetElement.innerHTML = element.innerHTML;
      });

      FacetFiltersForm.renderActiveFacets(parsedHTML);
      FacetFiltersForm.renderAdditionalElements(parsedHTML);

      if (countsToRender) FacetFiltersForm.renderCounts(countsToRender, event.target.closest('.js-filter'));

      // Tái khởi tạo sự kiện cho PriceRange
      document.querySelectorAll('price-range').forEach((priceRange) => {
        priceRange.bindCheckboxEvents();
      });
    } catch (error) {
      console.error('Error rendering filters:', error);
    }
  }

  static renderActiveFacets(html) {
    try {
      const activeFacetElementSelectors = ['.active-facets-mobile', '.active-facets-desktop'];
      activeFacetElementSelectors.forEach((selector) => {
        const activeFacetsElement = html.querySelector(selector);
        const targetElement = document.querySelector(selector);
        if (!targetElement || !activeFacetsElement) return;

        // Sử dụng nội dung active facets từ server
        targetElement.innerHTML = activeFacetsElement.innerHTML || '';
      });

      FacetFiltersForm.toggleActiveFacets(false);
    } catch (error) {
      console.error('Error rendering active facets:', error);
    }
  }

  static renderAdditionalElements(html) {
    try {
      const mobileElementSelectors = ['.mobile-facets__open', '.mobile-facets__count', '.sorting'];
      mobileElementSelectors.forEach((selector) => {
        const sourceElement = html.querySelector(selector);
        const targetElement = document.querySelector(selector);
        if (sourceElement && targetElement) {
          targetElement.innerHTML = sourceElement.innerHTML;
        }
      });

      const mobileForm = document.getElementById('FacetFiltersFormMobile');
      if (mobileForm) {
        mobileForm.closest('menu-drawer')?.bindEvents();
      }
    } catch (error) {
      console.error('Error rendering additional elements:', error);
    }
  }

  static renderCounts(source, target) {
    try {
      const targetElement = target.querySelector('.facets__selected');
      const sourceElement = source.querySelector('.facets__selected');
      const targetElementAccessibility = target.querySelector('.facets__summary');
      const sourceElementAccessibility = source.querySelector('.facets__summary');

      if (sourceElement && targetElement) {
        targetElement.outerHTML = sourceElement.outerHTML;
      }
      if (sourceElementAccessibility && targetElementAccessibility) {
        targetElementAccessibility.outerHTML = sourceElementAccessibility.outerHTML;
      }
    } catch (error) {
      console.error('Error rendering counts:', error);
    }
  }

  static updateURLHash(searchParams) {
    try {
      history.pushState({ searchParams }, '', `${window.location.pathname}${searchParams && '?'.concat(searchParams)}`);
    } catch (error) {
      console.error('Error updating URL hash:', error);
    }
  }

  static getSections() {
    try {
      const productGrid = document.getElementById('product-grid');
      return [
        {
          section: productGrid ? productGrid.dataset.id : '',
        },
      ];
    } catch (error) {
      console.error('Error getting sections:', error);
      return [];
    }
  }

  createSearchParams(form) {
    try {
      const formData = new FormData(form);
      const currentParams = new URLSearchParams(window.location.search);
      const newParams = new URLSearchParams(formData);

      // Giữ tham số q từ URL hiện tại
      if (currentParams.has('q')) {
        newParams.set('q', currentParams.get('q'));
      }

      return newParams.toString();
    } catch (error) {
      console.error('Error creating search params:', error);
      return '';
    }
  }

  onSubmitForm(searchParams, event) {
    try {
      FacetFiltersForm.renderPage(searchParams, event);
    } catch (error) {
      console.error('Error in onSubmitForm:', error);
    }
  }

  onSubmitHandler(event) {
    try {
      event.preventDefault();
      const form = event.target.closest('form') || event.target;
      const isMobile = form.id === 'FacetFiltersFormMobile';

      if (
        event.srcElement?.className.includes('mobile-facets__checkbox') ||
        event.srcElement?.className.includes('js-price-checkbox') ||
        form.id === 'FacetFiltersFormMobile'
      ) {
        const searchParams = this.createSearchParams(form);
        this.onSubmitForm(searchParams, event);
      } else {
        const sortFilterForms = document.querySelectorAll('facet-filters-form form');
        const forms = [];
        sortFilterForms.forEach((form) => {
          if (!isMobile) {
            if (
              form.id === 'FacetSortForm' ||
              form.id === 'FacetFiltersForm' ||
              form.id === 'FacetSortDrawerForm' ||
              form.id === 'FacetFiltersFormPrice'
            ) {
              const noJsElements = document.querySelectorAll('.no-js-list');
              noJsElements.forEach((el) => el.remove());
              const params = this.createSearchParams(form);
              if (params) forms.push(params);
            }
          } else if (form.id === 'FacetFiltersFormMobile') {
            const params = this.createSearchParams(form);
            if (params) forms.push(params);
          }
        });
        // Hợp nhất các tham số từ các form và giữ tham số q
        const currentParams = new URLSearchParams(window.location.search);
        const mergedParams = new URLSearchParams(forms.join('&'));
        if (currentParams.has('q')) {
          mergedParams.set('q', currentParams.get('q'));
        }
        this.onSubmitForm(mergedParams.toString(), event);
      }
    } catch (error) {
      console.error('Error in submit handler:', error);
    }
  }

  onActiveFilterClick(event) {
    try {
      event.preventDefault();
      FacetFiltersForm.toggleActiveFacets();
      const url =
        event.currentTarget.href.indexOf('?') === -1
          ? ''
          : event.currentTarget.href.slice(event.currentTarget.href.indexOf('?') + 1);
      // Giữ tham số q khi xóa bộ lọc
      const currentParams = new URLSearchParams(window.location.search);
      const newParams = new URLSearchParams(url);
      if (currentParams.has('q') && !newParams.has('q')) {
        newParams.set('q', currentParams.get('q'));
      }
      FacetFiltersForm.renderPage(newParams.toString());
      document.querySelectorAll('price-range').forEach((priceRange) => {
        priceRange.updateFromSearchParams(newParams.toString());
      });
    } catch (error) {
      console.error('Error in active filter click:', error);
    }
  }

  static handleRemoveAll() {
    try {
      // Giữ tham số q khi xóa tất cả bộ lọc
      const currentParams = new URLSearchParams(window.location.search);
      const newParams = new URLSearchParams();
      if (currentParams.has('q')) {
        newParams.set('q', currentParams.get('q'));
      }
      FacetFiltersForm.renderPage(newParams.toString());
      document.querySelectorAll('price-range').forEach((priceRange) => {
        priceRange.updateFromSearchParams(newParams.toString());
        priceRange.bindCheckboxEvents();
      });
      document.querySelectorAll('facet-filters-form').forEach((form) => {
        form.bindFormEvents();
      });
    } catch (error) {
      console.error('Error in handleRemoveAll:', error);
    }
  }
}

FacetFiltersForm.filterData = [];
FacetFiltersForm.searchParamsInitial = window.location.search.slice(1);
FacetFiltersForm.searchParamsPrev = window.location.search.slice(1);
customElements.define('facet-filters-form', FacetFiltersForm);
FacetFiltersForm.setListeners();

// Gắn sự kiện cho nút Remove All
document.addEventListener('DOMContentLoaded', () => {
  try {
    const removeAllButton = document.querySelector('.active-facets__clear');
    if (removeAllButton && !removeAllButton.dataset.listenerAdded) {
      removeAllButton.addEventListener('click', (event) => {
        event.preventDefault();
        FacetFiltersForm.handleRemoveAll();
      });
      removeAllButton.dataset.listenerAdded = 'true';
    }
  } catch (error) {
    console.error('Error binding remove all button:', error);
  }
});

class PriceRange extends HTMLElement {
  constructor() {
    super();
    this.minInput = this.querySelector('#Mobile-Filter-Min') || this.querySelector('#Filter-Min');
    this.maxInput = this.querySelector('#Mobile-Filter-Max') || this.querySelector('#Filter-Max');
    this.form = this.querySelector('form');

    this.bindCheckboxEvents();
  }

  bindCheckboxEvents() {
    try {
      this.querySelectorAll('.js-price-checkbox').forEach((checkbox) => {
        if (!checkbox.dataset.listenerAdded) {
          checkbox.addEventListener('change', () => {
            try {
              if (checkbox.checked) {
                const min = checkbox.dataset.min || '0';
                const max = checkbox.dataset.max || '';

                this.minInput.value = min;
                this.maxInput.value = max;

                // Bỏ chọn các checkbox khác
                this.querySelectorAll('.js-price-checkbox').forEach((cb) => {
                  if (cb !== checkbox) cb.checked = false;
                });

                // Kiểm tra giá trị hợp lệ
                this.adjustToValidValues(this.minInput);
                this.adjustToValidValues(this.maxInput);
              } else if (!this.querySelector('.js-price-checkbox:checked')) {
                this.minInput.value = '';
                this.maxInput.value = '';
              }

              // Kích hoạt sự kiện input
              const inputEvent = new Event('input', { bubbles: true });
              this.form.dispatchEvent(inputEvent);
            } catch (error) {
              console.error('Error in price checkbox change:', error);
            }
          });
          checkbox.dataset.listenerAdded = 'true';
        }
      });

      [this.minInput, this.maxInput].forEach((input) => {
        if (!input.dataset.listenerAdded) {
          input.addEventListener('change', () => {
            try {
              this.querySelectorAll('.js-price-checkbox').forEach((cb) => {
                cb.checked = false;
              });
              this.adjustToValidValues(input);
              const inputEvent = new Event('input', { bubbles: true });
              this.form.dispatchEvent(inputEvent);
            } catch (error) {
              console.error('Error in input change:', error);
            }
          });
          input.dataset.listenerAdded = 'true';
        }
      });
    } catch (error) {
      console.error('Error binding checkbox events:', error);
    }
  }

  adjustToValidValues(input) {
    try {
      const value = Number(input.value) || 0;
      const min = Number(input.getAttribute('min')) || 0;
      const max = Number(input.getAttribute('max')) || Infinity;

      if (value < min) input.value = min;
      if (value > max) input.value = max;
    } catch (error) {
      console.error('Error adjusting input values:', error);
    }
  }

  updateFromSearchParams(searchParams) {
    try {
      const params = new URLSearchParams(searchParams);
      const min = params.get('filter.v.price.gte') || '';
      const max = params.get('filter.v.price.lte') || '';

      this.minInput.value = min;
      this.maxInput.value = max;

      this.querySelectorAll('.js-price-checkbox').forEach((checkbox) => {
        const checkboxMin = checkbox.dataset.min || '0';
        const checkboxMax = checkbox.dataset.max || '';
        checkbox.checked = checkboxMin === min && (checkboxMax === max || (!checkboxMax && !max));
      });
    } catch (error) {
      console.error('Error updating PriceRange from searchParams:', error);
    }
  }
}

customElements.define('price-range', PriceRange);

class FacetRemove extends HTMLElement {
  constructor() {
    super();
    const facetLink = this.querySelector('a');
    if (facetLink) {
      facetLink.setAttribute('role', 'button');
      facetLink.addEventListener('click', this.closeFilter.bind(this));
      facetLink.addEventListener('keyup', (event) => {
        event.preventDefault();
        if (event.code.toUpperCase() === 'SPACE') this.closeFilter(event);
      });
    }
  }

  closeFilter(event) {
    try {
      event.preventDefault();
      const form = this.closest('facet-filters-form') || document.querySelector('facet-filters-form');
      if (form) form.onActiveFilterClick(event);
    } catch (error) {
      console.error('Error in closeFilter:', error);
    }
  }
}

customElements.define('facet-remove', FacetRemove);