const body = document.body;
const header = document.querySelector(".site-header");
const themeToggle = document.getElementById("themeToggle");
const revealItems = document.querySelectorAll(".reveal-up");
const sections = Array.from(document.querySelectorAll("main .section"));
const heroBg = document.querySelector(".hero-bg");

const setTheme = (theme) => {
	body.setAttribute("data-theme", theme);
	localStorage.setItem("impastay-theme", theme);
};

const savedTheme = localStorage.getItem("impastay-theme");
if (savedTheme) {
	setTheme(savedTheme);
}

themeToggle?.addEventListener("click", () => {
	const isDark = body.getAttribute("data-theme") === "dark";
	setTheme(isDark ? "light" : "dark");
});

// Download App Modal
const downloadBtn = document.getElementById("openDownloadModal");
const downloadModalElement = document.getElementById("downloadModal");
const downloadModal = downloadModalElement ? new bootstrap.Modal(downloadModalElement) : null;
const downloadOwner = document.getElementById('downloadOwner');
const downloadCustomer = document.getElementById('downloadCustomer');

downloadBtn?.addEventListener('click', (e) => {
	e.preventDefault();
	downloadModal?.show();
});

const triggerApkDownload = (button) => {
	button?.addEventListener('click', (e) => {
		e.preventDefault();
		const url = button.getAttribute('href');
		const fileName = button.getAttribute('download') || '';
		if (!url) {
			return;
		}

		const tempLink = document.createElement('a');
		tempLink.href = url;
		if (fileName) {
			tempLink.download = fileName;
		}
		tempLink.style.display = 'none';
		document.body.appendChild(tempLink);
		tempLink.click();
		tempLink.remove();
		downloadModal?.hide();
	});
};

triggerApkDownload(downloadOwner);
triggerApkDownload(downloadCustomer);

window.addEventListener("scroll", () => {
	if (window.scrollY > 28) {
		header?.classList.add("is-scrolled");
	} else {
		header?.classList.remove("is-scrolled");
	}
});

const revealOnView = new IntersectionObserver(
	(entries) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add("revealed");
				revealOnView.unobserve(entry.target);
			}
		});
	},
	{ threshold: 0.16 }
);

revealItems.forEach((item) => revealOnView.observe(item));

sections.forEach((section, index) => {
	section.classList.add("section-scroll");
	if (index === 0) {
		section.classList.add("in-view");
	}
});

const sectionOnView = new IntersectionObserver(
	(entries) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add("in-view");
			} else if (entry.boundingClientRect.top > 0) {
				entry.target.classList.remove("in-view");
			}
		});
	},
	{ threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
);

sections.forEach((section) => sectionOnView.observe(section));

const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
body.appendChild(progressBar);

let lastY = window.scrollY;
let lastTime = performance.now();
let velocityBoost = 0;
let decayFrame = 0;

const applyVelocityBoost = () => {
	document.documentElement.style.setProperty("--velocity-boost", velocityBoost.toFixed(3));
};

const decayVelocityBoost = () => {
	velocityBoost *= 0.93;
	if (velocityBoost < 0.004) {
		velocityBoost = 0;
		applyVelocityBoost();
		cancelAnimationFrame(decayFrame);
		decayFrame = 0;
		return;
	}
	applyVelocityBoost();
	decayFrame = requestAnimationFrame(decayVelocityBoost);
};

const updateProgress = () => {
	const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
	const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
	progressBar.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
};

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener(
	"scroll",
	() => {
		const now = performance.now();
		const deltaY = Math.abs(window.scrollY - lastY);
		const deltaT = Math.max(now - lastTime, 16);
		const velocity = deltaY / deltaT;
		velocityBoost = Math.min(0.3, velocity * 0.1);
		applyVelocityBoost();

		if (!decayFrame) {
			decayFrame = requestAnimationFrame(decayVelocityBoost);
		}

		lastY = window.scrollY;
		lastTime = now;
	},
	{ passive: true }
);
updateProgress();
applyVelocityBoost();

const moveParallax = () => {
	const y = window.scrollY;
	if (heroBg) {
		heroBg.style.transform = `translateY(${y * 0.08}px)`;
	}
};

window.addEventListener("scroll", moveParallax, { passive: true });

if (window.gsap && window.ScrollTrigger) {
	gsap.registerPlugin(ScrollTrigger);

	gsap.from(".hero-content .pill, .hero-content h1, .hero-content .lead-text, .hero-content .btn", {
		opacity: 0,
		y: 38,
		duration: 1.15,
		stagger: 0.2,
		ease: "power2.out"
	});

	gsap.utils.toArray(".feature-card, .testimonial-card, .tech-pill").forEach((item) => {
		gsap.from(item, {
			opacity: 0,
			y: 34,
			duration: 0.95,
			ease: "power2.out",
			scrollTrigger: {
				trigger: item,
				start: "top 88%"
			}
		});
	});
}

const showcaseTrack = document.getElementById("showcaseTrack");
const slides = Array.from(document.querySelectorAll(".showcase-slide"));
const prevSlide = document.getElementById("prevSlide");
const nextSlide = document.getElementById("nextSlide");
let activeIndex = 0;

const updateActiveSlide = (index) => {
	slides.forEach((slide, idx) => slide.classList.toggle("is-active", idx === index));
};

const scrollToSlide = (index) => {
	if (!showcaseTrack || !slides.length) {
		return;
	}
	activeIndex = (index + slides.length) % slides.length;
	slides[activeIndex].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
	updateActiveSlide(activeIndex);
};

prevSlide?.addEventListener("click", () => scrollToSlide(activeIndex - 1));
nextSlide?.addEventListener("click", () => scrollToSlide(activeIndex + 1));

const featureCarouselTracks = Array.from(document.querySelectorAll(".feature-3d-track"));

const initializeFeatureCarousel = (track) => {
	const items = Array.from(track.querySelectorAll(".feature-3d-item"));
	if (!items.length) {
		return;
	}

	let activeCarouselIndex = 0;
	let autoTimer = 0;
	const angleStep = 360 / items.length;

	const getCarouselRadius = () => {
		const sampleCard = items[0];
		const cardWidth = sampleCard ? sampleCard.offsetWidth : 220;
		const gap = window.innerWidth < 576 ? 46 : window.innerWidth < 992 ? 62 : 82;
		const step = (2 * Math.PI) / items.length;
		const computedRadius = (cardWidth + gap) / (2 * Math.tan(step / 2));
		const tuned = computedRadius * 0.9;
		const minRadius = window.innerWidth < 576 ? 250 : window.innerWidth < 992 ? 360 : 500;
		const maxRadius = window.innerWidth < 576 ? 430 : window.innerWidth < 992 ? 640 : 900;
		return Math.max(minRadius, Math.min(maxRadius, Math.round(tuned)));
	};

	const updateCarousel = () => {
		const radius = getCarouselRadius();
		items.forEach((item, index) => {
			const angle = index * angleStep;
			item.style.transform = `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${radius}px)`;
			item.classList.toggle("is-front", index === activeCarouselIndex);
		});
		track.style.transform = `rotateX(-14deg) rotateY(${-activeCarouselIndex * angleStep}deg)`;
	};

	const stepCarousel = (direction) => {
		track.classList.add("is-rotating");
		activeCarouselIndex = (activeCarouselIndex + direction + items.length) % items.length;
		updateCarousel();
	};

	track.addEventListener("transitionend", (event) => {
		if (event.propertyName === "transform") {
			track.classList.remove("is-rotating");
		}
	});

	const startAuto = () => {
		if (autoTimer) {
			return;
		}
		autoTimer = window.setInterval(() => stepCarousel(1), 2400);
	};

	const stopAuto = () => {
		if (!autoTimer) {
			return;
		}
		window.clearInterval(autoTimer);
		autoTimer = 0;
	};

	track.addEventListener("mouseenter", stopAuto);
	track.addEventListener("mouseleave", startAuto);
	track.addEventListener("touchstart", stopAuto, { passive: true });
	track.addEventListener("touchend", startAuto, { passive: true });
	window.addEventListener("resize", updateCarousel);

	updateCarousel();
	startAuto();
};

featureCarouselTracks.forEach(initializeFeatureCarousel);
