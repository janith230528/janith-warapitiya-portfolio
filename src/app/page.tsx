import { cookies } from "next/headers";
import { PortfolioProvider } from "./(components)/PortfolioData";
import { PortfolioMode } from "./(components)/PortfolioMode";
import Navbar from "./(components)/Navbar";
import Achievements from "./(components)/Achievements";
import About from "./(components)/About";
import Skills from "./(components)/Skills";
import Certifications from "./(components)/Certifications";
import Blogs from "./(components)/Blogs";
import Contact from "./(components)/Contact";
import Footer from "./(components)/Footer";
import ScrollCue from "./(components)/ScrollCue";
import Lastwork from "./(components)/Lastwork";
import Mainpage from "./(components)/Mainpage";

export default async function Home() {
  const saved = cookies().get("portfolio-mode")?.value;
  const initialMode = saved === "creative" || saved === "professional" ? saved : undefined;
  const endpoint =
    process.env.PORTFOLIO_API_URL || "http://localhost:5000/api/v1/portfolio";
  const res = await fetch(endpoint, {
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (!res?.ok)
    return (
      <main className="p-12 text-center">
        Portfolio temporarily unavailable. Please try again shortly.
      </main>
    );
  const data = await res.json();
  return (
    <PortfolioProvider data={data}>
      <PortfolioMode initialMode={initialMode}>
        <Navbar />
        <Mainpage />
        <Achievements />
        <main>
          <About />
          <Skills />
          <Certifications />
          <Lastwork />
          <Blogs />
          <Contact />
        </main>
        <Footer />
        <ScrollCue />
      </PortfolioMode>
    </PortfolioProvider>
  );
}
