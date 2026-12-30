const form = document.querySelector("#enquire-info");
const acknowledgement = document.querySelector("#acknowledgement");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
	menuToggle.addEventListener("click", () => {
		const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
		menuToggle.setAttribute("aria-expanded", String(!isOpen));
		menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
		navigation.classList.toggle("is-open", !isOpen);
	});

	navigation.querySelectorAll("a").forEach(link => {
		link.addEventListener("click", () => {
			navigation.classList.remove("is-open");
			menuToggle.setAttribute("aria-expanded", "false");
			menuToggle.setAttribute("aria-label", "Open navigation menu");
		});
	});

	document.addEventListener("keydown", event => {
		if (event.key === "Escape") {
			navigation.classList.remove("is-open");
			menuToggle.setAttribute("aria-expanded", "false");
			menuToggle.setAttribute("aria-label", "Open navigation menu");
			menuToggle.focus();
		}
	});
}

if (form) {
	form.addEventListener("submit", async event => {
		event.preventDefault();
		const submitButton = form.querySelector('button[type="submit"]');
		const originalLabel = submitButton.textContent;
		submitButton.disabled = true;
		submitButton.textContent = "Sending…";

		try {
			// Replace this placeholder with the verified FormSubmit endpoint before publishing.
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
			if (result.success === "false" || result.success === false) {
				throw new Error("The form service did not accept the submission.");
			}

			acknowledgement.hidden = false;
			acknowledgement.innerHTML = "<h2>Thank You</h2><p>Your submission has been received.</p>";
			form.reset();
		} catch (error) {
			console.error(error);
			acknowledgement.hidden = false;
			acknowledgement.textContent = "Sorry, we could not send your enquiry. Please try again or call us using the numbers below.";
			acknowledgement.setAttribute("role", "alert");
		} finally {
			submitButton.disabled = false;
			submitButton.textContent = originalLabel;
		}
	});
}
