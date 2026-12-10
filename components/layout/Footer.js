
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 bg-[#493a35] text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">

        {/* COLUMN 1: SCHOOL INFORMATION */}
        <div>
          <h2 className="mb-3 text-xl font-bold tracking-wide">
            LITTLE STAR
          </h2>

          <p className="text-sm leading-7 text-white/70">
            Little Star Public School is committed to nurturing young minds
            through quality education, values and meaningful learning.
          </p>

          {/* SOCIAL MEDIA */}
          <div className="mt-6">
            <h3 className="mb-3 text-sm font-semibold">
              Follow Us
            </h3>

            <div className="flex items-center gap-3">
              {/* Facebook */}
              <a
                href="https://www.facebook.com/profile.php?id=100075516774433"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#1877F2]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/@Lspsjharsuguda"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#FF0000]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* COLUMN 2: QUICK LINKS */}
        <div>
          <h3 className="mb-4 font-semibold">Quick Links</h3>

          <ul className="space-y-3 text-sm text-white/70">
            <li><Link href="/about" className="transition hover:text-white">About Us</Link></li>
            <li><Link href="/academics" className="transition hover:text-white">Academics</Link></li>
            <li><Link href="/admissions" className="transition hover:text-white">Admissions</Link></li>
            <li><Link href="/our-team" className="transition hover:text-white">Our Team</Link></li>
            <li><Link href="/facilities" className="transition hover:text-white">Facilities</Link></li>
            <li><Link href="/contact" className="transition hover:text-white">Contact Us</Link></li>
          </ul>
        </div>

        {/* COLUMN 3: RESOURCES */}
        <div>
          <h3 className="mb-4 font-semibold">Resources</h3>

          <ul className="space-y-3 text-sm text-white/70">
            <li><Link href="/media" className="transition hover:text-white">Photo Gallery</Link></li>
            <li><Link href="/resources" className="transition hover:text-white">Notices & Downloads</Link></li>
            <li><Link href="/mandatory-disclosure" className="transition hover:text-white">Mandatory Disclosure</Link></li>
          </ul>
        </div>

        {/* COLUMN 4: CONTACT */}
        <div>
          <h3 className="mb-4 font-semibold">Contact Us</h3>

          <div className="space-y-4 text-sm leading-6 text-white/70">
{/* Main Branch */}
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#E8C9A8]">
        Main Branch
      </p>

      <p>
        Little Star Public School
      </p>

      <p className="mt-1">
        Power House Road, Sarbahal,
        Jharsuguda, Odisha – 768201, India.
      </p>
    </div>

    {/* Divider */}
    <div className="border-t border-white/15" />

    {/* Kindergarten Branch */}
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#E8C9A8]">
        Kindergarten Branch
      </p>

      <p>
        Little Star Kindergarten
      </p>

      <p className="mt-1">
        Railway Fatak, Hena Bagicha,
        Sarbahal, Jharsuguda,
        Odisha – 768201, India.
      </p>
    </div>
<div>
</div>
            <a
              href="tel:+918763220914"
              className="block transition hover:text-white"
            >
              Phone: 06645-317315, +91 9937227644
            </a>

            <a
              href="mailto:lsps.jsg@gmail.com"
              className="block break-all transition hover:text-white"
            >
              Email: support@littlestarpublicschool.com
            </a>
          </div>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 border-t border-white/15 px-5 py-5 text-xs text-white/60 sm:flex-row">
        <p>
          © {new Date().getFullYear()} Little Star Public School. All rights reserved.
        </p>

        <p>Designed with care for young learners.</p>
      </div>
    </footer>
  );
}
