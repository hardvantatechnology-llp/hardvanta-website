import Blog from "../Blog";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";

export const metadata = {
  title: "Blog | Hardvanta Technologies LLP",
  description:
    "Short, practical reads on embedded systems, IoT, PCB design, and building hardware that actually ships.",
};

export default function BlogPage() {
  return (
    <>
      <Navbar />
      <Blog />
      <Footer />
    </>
  );
}