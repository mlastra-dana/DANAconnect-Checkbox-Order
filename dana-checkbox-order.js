(function () {
    "use strict";

    const PREFIX = "ORDEN_";
    const SEPARATOR = ";";
    const groups = new Map();

    function getLabel(checkbox) {
        return checkbox.labels && checkbox.labels.length
            ? checkbox.labels[0].textContent.trim()
            : "";
    }

    function sync(group, config) {
        const selected = Array.from(
            group.querySelectorAll('input[type="checkbox"]')
        ).filter(function (checkbox) {
            return checkbox.checked && !checkbox.disabled;
        });

        config.order = config.order.filter(function (checkbox) {
            return selected.includes(checkbox);
        });

        selected.forEach(function (checkbox) {
            if (!config.order.includes(checkbox)) {
                config.order.push(checkbox);
            }
        });

        const value = config.order
            .map(getLabel)
            .join(SEPARATOR);

        config.input.value = value;

        config.input.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        config.input.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        console.log("[DANA Orden]", config.label, value);
    }

    function init() {
        const forms = document.querySelectorAll('form[id^="form_"]');

        forms.forEach(function (form) {
            if (form.dataset.danaOrderInitialized) return;

            form.dataset.danaOrderInitialized = "true";

            form.querySelectorAll("li.checkboxes").forEach(function (group) {
                const auxiliary = group.nextElementSibling;

                if (!auxiliary) return;

                const label = auxiliary.querySelector(
                    "label.description, span.description"
                );

                if (!label) return;

                const labelText = label.textContent.trim();

                if (!labelText.startsWith(PREFIX)) return;

                const input = auxiliary.querySelector(
                    'input[type="text"], textarea'
                );

                if (!input || input.disabled) return;

                const config = {
                    label: labelText,
                    input: input,
                    order: []
                };

                groups.set(group, config);

                input.readOnly = true;

                auxiliary.style.setProperty(
                    "display", "none", "important"
                );

                sync(group, config);

                console.log(
                    "[DANA Orden] Campo vinculado:",
                    group.id,
                    labelText
                );
            });

            form.addEventListener("change", function (event) {
                const checkbox = event.target;

                if (!checkbox.matches('input[type="checkbox"]')) return;

                const group = checkbox.closest("li.checkboxes");

                if (!group || !groups.has(group)) return;

                const config = groups.get(group);

                config.order = config.order.filter(function (item) {
                    return item !== checkbox;
                });

                if (checkbox.checked) {
                    config.order.push(checkbox);
                }

                sync(group, config);
            });

            form.addEventListener("submit", function () {
                groups.forEach(function (config, group) {
                    if (form.contains(group)) {
                        sync(group, config);
                    }
                });
            }, true);
        });

        console.log(
            "[DANA Orden] Grupos configurados:",
            groups.size
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
