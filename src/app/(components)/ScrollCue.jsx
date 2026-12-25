'use client';

import { useEffect, useState } from "react";
import { ChevronsDown } from "lucide-react";
import stylecss from "./Mainpage.module.css";

export default function ScrollCue() {
    const [backToTop, setBackToTop] = useState(false);
    useEffect(() => {
        const update = () => setBackToTop(window.scrollY > 40);
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, []);
    return (
        <a aria-label={backToTop ? "Back to Top" : "Scroll Down"} href={backToTop ? "#section1" : "#section2"} className={stylecss.scroll} data-up={backToTop}>
            {backToTop ? "Back to Top" : "Scroll Down"}
            <span><ChevronsDown size={20} aria-hidden="true" /></span>
        </a>
    );
}
