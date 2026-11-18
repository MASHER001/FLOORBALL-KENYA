
/**
 * FLOORBALLKENYA
 * Partners Page JavaScript
 *
 * Responsibilities:
 * - Inject shared header and footer
 * - Initialize GSAP animations
 * - Animate page headline
 * - Initialize scroll reveals
 * - Stagger sponsorship package cards
 */

// Shared components
import { injectChrome } from "../main.js";

// Animation modules
import {
    initReveals,
    staggerCards,
    headlineReveal
} from "../motion/scroll.js";

import { loadGSAP } from "../motion/core.js";


/**
 * Initialize the Partners page
 */
async function initPartnersPage() {

    // Inject shared header and footer
    injectChrome({
        active: ""
    });

    // Load GSAP animation library
    await loadGSAP();

    // Animate the main page heading
    headlineReveal("[data-section-headline]");

    // Initialize scroll reveal animations
    initReveals();

    // Stagger sponsorship package cards
    staggerCards(".grid-cards");
}


/**
 * Start page initialization
 */
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initPartnersPage,
        { once: true }
    );

} else {

    initPartnersPage();

}
