document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".slider-component").forEach((sliderComponent) => {
    const slider = sliderComponent.querySelector(".slider");
    const slides = slider.querySelectorAll(".slider__slide");
    const prevButton = sliderComponent.querySelector(".slider-button--prev");
    const nextButton = sliderComponent.querySelector(".slider-button--next");

    let currentIndex = 1; // Bắt đầu từ 1 vì sẽ thêm clone
    const slideWidth = slides[0].offsetWidth;

    // ✅ Thêm clone (copy slide đầu & cuối)
    const firstClone = slides[0].cloneNode(true);
    const lastClone = slides[slides.length - 1].cloneNode(true);

    firstClone.classList.add("clone");
    lastClone.classList.add("clone");

    slider.appendChild(firstClone); // Thêm clone của slide đầu tiên vào cuối
    slider.insertBefore(lastClone, slides[0]); // Thêm clone của slide cuối vào đầu

    const allSlides = slider.querySelectorAll(".slider__slide");

    // ✅ Set vị trí ban đầu (dịch sang slide thực đầu tiên)
    slider.style.transform = `translateX(-${slideWidth}px)`;

    function moveSlide(index) {
      slider.style.transition = "transform 0.4s ease-in-out";
      slider.style.transform = `translateX(-${index * slideWidth}px)`;
    }

    nextButton.addEventListener("click", function () {
      if (currentIndex >= allSlides.length - 1) return; // Tránh bấm nhanh quá

      currentIndex++;
      moveSlide(currentIndex);

      // ✅ Khi đến clone, nhảy về slide thật mà không có transition
      setTimeout(() => {
        if (currentIndex === allSlides.length - 1) {
          slider.style.transition = "none";
          currentIndex = 1;
          slider.style.transform = `translateX(-${slideWidth}px)`;
        }
      }, 400);
    });

    prevButton.addEventListener("click", function () {
      if (currentIndex <= 0) return;

      currentIndex--;
      moveSlide(currentIndex);

      // ✅ Khi đến clone, nhảy về slide thật mà không có transition
      setTimeout(() => {
        if (currentIndex === 0) {
          slider.style.transition = "none";
          currentIndex = allSlides.length - 2;
          slider.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
        }
      }, 400);
    });
  });
});
