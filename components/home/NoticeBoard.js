
import Link from "next/link";

const notices = [
  {
    id: 1,
    category: "Admissions",
    title: "Admissions Open for Academic Year 2027–28",
    description:
      "Applications are invited for admission from Nursery to Class IX for the academic session 2027–28.",
    link: "/admissions/apply",
linkText: "Apply for Admission",
    status: "NEW",
  },
];

export default function NoticeBoard() {
  return (
    <section className="relative overflow-hidden bg-[#F8F5EF] py-14 md:py-16">

      {/* Decorative Background */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#C24D4A]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5">

        {/* Section Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#C24D4A]" />
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#C24D4A]">
                Important Information
              </p>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#493A35] md:text-4xl">
              School Notice Board
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#75665C] md:text-base">
              Stay informed about important announcements, admissions
              and updates from our school.
            </p>
          </div>

          {/* Live Notice Indicator */}
          <div className="flex w-fit items-center gap-2 rounded-full border border-[#E8DDC9] bg-white px-4 py-2 shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C24D4A] opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#C24D4A]" />
            </span>

            <span className="text-xs font-bold text-[#493A35]">
              NOTICE UPDATES
            </span>
          </div>
        </div>

        {/* Notices */}
        <div className="space-y-4">
          {notices.map((notice) => (
            <article
              key={notice.id}
              className="group relative overflow-hidden rounded-2xl border border-[#E8DDC9] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Animated Left Accent */}
              <div className="absolute inset-y-0 left-0 w-1.5 bg-[#C24D4A] transition-all duration-300 group-hover:w-2.5" />

              <div className="flex flex-col gap-5 p-5 pl-7 md:flex-row md:items-center md:gap-6 md:p-7 md:pl-9">

                {/* Notice Icon */}
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F8E9E2] text-[#C24D4A] transition-transform duration-300 group-hover:scale-110">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-7 w-7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 3h7l5 5v13H4V3h4Z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 3v6h6M8 13h8M8 17h8"
                    />
                  </svg>
                </div>

                {/* Notice Content */}
                <div className="min-w-0 flex-1">

                  <div className="mb-2 flex flex-wrap items-center gap-2">

                    <span className="rounded-full bg-[#F8E9E2] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#A53E3B]">
                      {notice.category}
                    </span>

                    {/* Animated NEW Badge */}
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C24D4A]/10 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#C24D4A]">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C24D4A] opacity-60 motion-reduce:animate-none" />
                        <span className="relative h-2 w-2 rounded-full bg-[#C24D4A]" />
                      </span>
                      {notice.status}
                    </span>

                  </div>

                  <h3 className="text-lg font-bold leading-snug text-[#493A35] transition-colors group-hover:text-[#C24D4A] md:text-xl">
                    {notice.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#75665C]">
                    {notice.description}
                  </p>
                </div>

                {/* Admission Button */}
                <Link
                  href={notice.link}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C24D4A] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#C24D4A]/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7A3032] hover:shadow-lg"
                >
                  {notice.linkText}
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>

              </div>
            </article>
          ))}
        </div>

        {/* Bottom Information */}
        <p className="mt-5 text-xs text-[#75665C]">
          Please check this section regularly for important school announcements.
        </p>

      </div>
    </section>
  );
}
