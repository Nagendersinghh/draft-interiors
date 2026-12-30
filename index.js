const form = document.querySelector("#enquire-info");
const acknowledgement = document.querySelector("#acknowledgement");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const siteHeader = document.querySelector("header");

if (siteHeader) {
	const themeColor = document.querySelector('meta[name="theme-color"]');
	const updateHeaderSurface = () => {
		const isScrolled = window.scrollY > 24;
		siteHeader.classList.toggle("is-scrolled", isScrolled);
		if (themeColor) themeColor.setAttribute("content", isScrolled ? "#fff8f0" : "#211d16");
	};
	updateHeaderSurface();
	window.addEventListener("scroll", updateHeaderSurface, { passive: true });
}

if (menuToggle && navigation) {
	menuToggle.addEventListener("click", () => {
		const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
		menuToggle.setAttribute("aria-expanded", String(!isOpen));
		menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
		navigation.classList.toggle("is-open", !isOpen);
		siteHeader.classList.toggle("menu-open", !isOpen);
	});

	navigation.querySelectorAll("a").forEach(link => {
		link.addEventListener("click", () => {
			navigation.classList.remove("is-open");
			siteHeader.classList.remove("menu-open");
			menuToggle.setAttribute("aria-expanded", "false");
			menuToggle.setAttribute("aria-label", "Open navigation menu");
		});
	});

	document.addEventListener("keydown", event => {
		if (event.key === "Escape") {
			navigation.classList.remove("is-open");
			siteHeader.classList.remove("menu-open");
			menuToggle.setAttribute("aria-expanded", "false");
			menuToggle.setAttribute("aria-label", "Open navigation menu");
			menuToggle.focus();
		}
	});
}

if (form) {
	const acknowledgement = document.querySelector("#acknowledgement");
	const submissionError = document.querySelector("#submission-error");
	const submitButton = form.querySelector('button[type="submit"]');
	const requiredFields = [
		{ name: "name", message: "Please enter your name." },
		{ name: "email", message: "Please enter your email address." },
		{ name: "phone", message: "Please enter your phone number." }
	];
	const fieldError = name => form.querySelector(`#${name}-error`);

	function validateField(field) {
		const error = fieldError(field.name);
		let message = "";

		if (field.name === "consent") {
			if (!field.checked) message = "Please agree before sending your enquiry.";
		} else if (field.required && !field.value.trim()) {
			message = requiredFields.find(item => item.name === field.name)?.message || "Please complete this field.";
		} else if (field.type === "email" && field.value.trim() && !field.validity.valid) {
			message = "Please enter a valid email address.";
		}

		if (error) error.textContent = message;
		field.setAttribute("aria-invalid", String(Boolean(message)));
		return !message;
	}

	function clearSubmissionMessage() {
		acknowledgement.hidden = true;
		acknowledgement.textContent = "";
		acknowledgement.removeAttribute("data-error");
		submissionError.hidden = true;
		submissionError.textContent = "";
	}

	form.querySelectorAll("input, select, textarea").forEach(field => {
		field.addEventListener("blur", () => validateField(field));
		field.addEventListener("input", () => {
			if (field.getAttribute("aria-invalid") === "true") validateField(field);
			clearSubmissionMessage();
		});
		field.addEventListener("change", () => {
			if (field.getAttribute("aria-invalid") === "true") validateField(field);
			clearSubmissionMessage();
		});
	});

	form.addEventListener("submit", async event => {
		event.preventDefault();
		clearSubmissionMessage();

		const fieldsToValidate = [
			...requiredFields.map(item => form.elements.namedItem(item.name)),
			form.elements.namedItem("consent")
		];
		const invalidFields = fieldsToValidate.filter(field => !validateField(field));
		if (invalidFields.length) {
			invalidFields[0].focus();
			return;
		}

		const originalLabel = submitButton.innerHTML;
		submitButton.disabled = true;
		submitButton.setAttribute("aria-busy", "true");
		submitButton.textContent = "Sending…";

		try {
			// Replace "redacted" with the existing FormSubmit key when publishing.
			const formEndpoint = "https://formsubmit.co/ajax/d0ddb6224e25de5049d4306cd64eaa5f";
			const response = await fetch(formEndpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Accept": "application/json"
				},
				body: JSON.stringify(Object.fromEntries(new FormData(form)))
			});

			if (!response.ok) throw new Error(`Form submission failed (${response.status})`);
			const result = await response.json();
			if (result.success === false || result.success === "false") {
				throw new Error(result.message || "The form service did not accept the submission.");
			}
			if (result.success !== true && result.success !== "true") {
				throw new Error("We could not confirm that your enquiry was received.");
			}

			form.hidden = true;
			acknowledgement.innerHTML = "<h2>Thank you for getting in touch.</h2><p>We've received your enquiry and will be in touch soon.</p>";
			acknowledgement.hidden = false;
			acknowledgement.focus();
		} catch (error) {
			console.error("Enquiry form submission error:", error);
			submissionError.textContent = "We couldn’t send your enquiry. Please try again in a moment.";
			submissionError.hidden = false;
		} finally {
			submitButton.disabled = false;
			submitButton.removeAttribute("aria-busy");
			submitButton.innerHTML = originalLabel;
		}
	});
}
