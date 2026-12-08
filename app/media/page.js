
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import MediaGallery from "../../components/media/MediaGallery";

export const metadata = {
  title: "Photo Gallery | Little Star Public School",
  description:
    "Explore photographs of school activities, celebrations, events and memorable moments at Little Star Public School, Jharsuguda.",
};

export default function MediaPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen bg-white">
        {/* Page Hero */}
        <section className="bg-[#F8F5EF] px-5 py-16 text-center md:py-20">
          <div className="mx-auto max-w-3xl">
            <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#C24D4A]">
              Moments That Matter
            </p>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#493A35] md:text-5xl">
              School Photo Gallery
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#75665C] md:text-lg">
              A collection of memories, celebrations, learning experiences
              and special moments from life at Little Star Public School.
            </p>
          </div>
        </section>

        {/* Gallery */}
        <section className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          <MediaGallery />
        </section>
      </main>

      <Footer />
    </>
  );
}
