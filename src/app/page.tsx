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

export default function Home() {
  return (
    <>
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
    </>
  );
}
