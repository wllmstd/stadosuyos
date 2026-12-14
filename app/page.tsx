import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Easel from "@/components/sections/Easel";
import Palette from "@/components/sections/Palette";
import Work from "@/components/sections/Work";

export default function Home() {
  return (
    <>
      <Hero />
      <Easel />
      <Work />
      <Palette />
      <About />
      <Contact />
    </>
  );
}
