
import RaceCategories from "./components/RaceCategories";

export default function Home() {
  return (
<<<<<<< HEAD
    <main className="min-h-screen overflow-x-hidden bg-white text-gray-900">

      {/* Responsive Navigation */}
      <nav className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-4">

          {/* Logo and Event Name */}
          <a href="#home" className="min-w-0 flex-1">
            <h1 className="truncate text-base font-extrabold tracking-wide text-blue-800 sm:text-xl">
              SIVAKASI MARATHON
            </h1>
            <p className="truncate text-[9px] font-semibold tracking-wide text-gray-500 sm:text-xs sm:tracking-widest">
              YMCA & CSI ST. PETER'S CHURCH
            </p>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-5 font-medium lg:flex">
            <a href="#home" className="hover:text-blue-700">
              Home
            </a>
            <a href="#about" className="hover:text-blue-700">
              About
            </a>
            <a href="#categories" className="hover:text-blue-700">
              Categories
            </a>
            <a href="#venue" className="hover:text-blue-700">
              Venue
            </a>
            <a
              href="/admin/login"
=======
    <main className="min-h-screen bg-white text-gray-900">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <div>
            <h1 className="text-xl font-extrabold tracking-wide text-blue-800">
              SIVAKASI MARATHON
            </h1>
            <p className="text-xs font-semibold tracking-widest text-gray-500">
              YMCA & CSI ST. PETER'S CHURCH
            </p>
          </div>

          <div className="hidden items-center gap-7 font-medium md:flex">
            <a href="#home" className="hover:text-blue-700">Home</a>
            <a href="#about" className="hover:text-blue-700">About</a>
            <a href="#categories" className="hover:text-blue-700">Categories</a>
            <a href="#venue" className="hover:text-blue-700">Venue</a>
            <a
              href="/admin/dashboard"
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
              className="text-gray-500 hover:text-blue-700"
            >
              Admin
            </a>
          </div>

<<<<<<< HEAD
          {/* Desktop Registration Buttons and Login */}
          <div className="hidden flex-col items-end gap-2 lg:flex">

            <div className="flex items-center gap-3">
              <a
                href="/school-admin/login"
                className="rounded-full border-2 border-blue-700 px-3 py-2 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
              >
                School Registration
              </a>

              <a
                href="/register"
                className="rounded-full bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow transition hover:bg-orange-600"
              >
                Register Now
              </a>
            </div>

            {/* Participant Login Link */}
            <p className="text-xs text-gray-600">
              Already Registered?{" "}
              <a
                href="/login"
                className="font-bold text-orange-600 transition hover:text-orange-700 hover:underline"
              >
                Login here
              </a>
            </p>

          </div>

          {/* Mobile and Tablet Navigation */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">

            {/* Registration Buttons and Login */}
            <div className="flex flex-col items-end gap-1">

              <div className="flex items-center gap-1">

                {/* School Registration */}
                <a
                  href="/school-admin/login"
                  className="whitespace-nowrap rounded-full border-2 border-blue-700 px-2 py-2 text-[9px] font-bold text-blue-800 transition hover:bg-blue-50 sm:px-3 sm:text-xs"
                >
                  School Registration
                </a>

                {/* Register Now */}
                <a
                  href="/register"
                  className="whitespace-nowrap rounded-full bg-orange-500 px-2.5 py-2 text-[10px] font-bold text-white shadow transition hover:bg-orange-600 sm:px-4 sm:text-sm"
                >
                  Register Now
                </a>

              </div>

              {/* Participant Login Link */}
              <p className="text-[10px] text-gray-600 sm:text-xs">
                Already Registered?{" "}
                <a
                  href="/login"
                  className="font-bold text-orange-600 underline underline-offset-2 hover:text-orange-700"
                >
                  Login here
                </a>
              </p>

            </div>

            {/* Other Navigation Options - Hamburger Dropdown */}
            <details className="group relative">

              <summary
                aria-label="Toggle navigation menu"
                className="flex h-10 w-10 shrink-0 cursor-pointer list-none items-center justify-center rounded-lg border-2 border-blue-700 text-2xl font-bold leading-none text-blue-800 transition hover:bg-blue-50 [&::-webkit-details-marker]:hidden"
              >
                <span className="group-open:hidden">
                  ☰
                </span>

                <span className="hidden group-open:inline">
                  ×
                </span>
              </summary>

              <div className="absolute right-0 top-12 z-[60] w-[min(85vw,300px)] rounded-xl border border-gray-200 bg-white p-4 shadow-2xl sm:p-5">

                <div className="flex flex-col gap-2 font-semibold text-gray-800">

                  <a
                    href="#home"
                    className="rounded-lg p-3 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    Home
                  </a>

                  <a
                    href="#about"
                    className="rounded-lg p-3 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    About
                  </a>

                  <a
                    href="#categories"
                    className="rounded-lg p-3 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    Categories
                  </a>

                  <a
                    href="#venue"
                    className="rounded-lg p-3 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    Venue
                  </a>

                  <hr />

                  <a
                    href="/admin/login"
                    className="rounded-lg p-3 text-gray-600 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    Admin
                  </a>

                </div>
              </div>

            </details>

          </div>

=======
          <div className="flex items-center gap-3">
  <a
    href="/school-admin/login"
    className="hidden rounded-full border-2 border-blue-700 px-5 py-2.5 font-bold text-blue-800 transition hover:bg-blue-50 sm:inline-block"
  >
    School Registration
  </a>

  <a
    href="/register"
    className="rounded-full bg-orange-500 px-5 py-2.5 font-bold text-white shadow hover:bg-orange-600"
  >
    Register Now
  </a>
</div>
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
<<<<<<< HEAD
        className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-cyan-700 px-4 py-16 text-white sm:px-6 sm:py-24"
=======
        className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-cyan-700 px-6 py-24 text-white"
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
      >
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-orange-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">

<<<<<<< HEAD
          <p className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest sm:px-5 sm:text-sm">
            YMCA, SIVAKASI & CSI ST. PETER'S CHURCH
          </p>

          <h2 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-7xl">
            MARATHON
            <span className="mt-2 block text-orange-400">
              2027
            </span>
          </h2>

          <p className="mt-6 text-xl font-semibold sm:text-2xl md:text-3xl">
            Run for Fitness. Run for Life.
          </p>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base md:text-lg">
=======
          <p className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-semibold tracking-widest">
            YMCA, SIVAKASI & CSI ST. PETER'S CHURCH
          </p>

          <h2 className="text-5xl font-black leading-tight tracking-tight md:text-7xl">
            MARATHON
            <span className="mt-2 block text-orange-400">2027</span>
          </h2>

          <p className="mt-6 text-xl font-semibold md:text-3xl">
            Run for Fitness. Run for Life.
          </p>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-blue-100 md:text-lg">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
            Come together, challenge yourself and celebrate the spirit of
            fitness at the Sivakasi Marathon 2027.
          </p>

<<<<<<< HEAD
          {/* Event Details */}
          <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-blue-100">
                EVENT DATE
              </p>
              <p className="mt-2 text-lg font-bold sm:text-xl">
                09 January 2027
              </p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-blue-100">
                REPORTING TIME
              </p>
              <p className="mt-2 text-lg font-bold sm:text-xl">
                5:30 AM
              </p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-blue-100">
                LOCATION
              </p>
              <p className="mt-2 text-lg font-bold sm:text-xl">
                Satchiyapuram
              </p>
=======
          <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-blue-100">EVENT DATE</p>
              <p className="mt-2 text-xl font-bold">09 January 2027</p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-blue-100">REPORTING TIME</p>
              <p className="mt-2 text-xl font-bold">5:30 AM</p>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-blue-100">LOCATION</p>
              <p className="mt-2 text-xl font-bold">Satchiyapuram</p>
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
            </div>

          </div>

          <a
            href="/register"
<<<<<<< HEAD
            className="mt-10 inline-block rounded-full bg-orange-500 px-8 py-4 text-base font-extrabold text-white shadow-xl transition hover:scale-105 hover:bg-orange-600 sm:px-10 sm:text-lg"
=======
            className="mt-10 inline-block rounded-full bg-orange-500 px-10 py-4 text-lg font-extrabold text-white shadow-xl transition hover:scale-105 hover:bg-orange-600"
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
          >
            JOIN THE MARATHON →
          </a>

        </div>
      </section>

      {/* About Section */}
<<<<<<< HEAD
      <section id="about" className="px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-12">
=======
      <section id="about" className="px-6 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952

          <div>
            <p className="font-bold uppercase tracking-widest text-orange-500">
              About the Event
            </p>

<<<<<<< HEAD
            <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
=======
            <h2 className="mt-3 text-3xl font-extrabold leading-tight md:text-4xl">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
              Every Step Makes You Stronger!
            </h2>

            <p className="mt-6 leading-8 text-gray-600">
              YMCA, Sivakasi and CSI St. Peter's Church, Sivakasi,
              jointly organise the Sivakasi Marathon 2027 to encourage
              fitness, health, unity and community participation.
            </p>

            <p className="mt-4 leading-8 text-gray-600">
              Whether you are a school student or an adult, take the
              opportunity to challenge yourself and be part of this
              exciting sporting event.
            </p>

            <div className="mt-7 rounded-xl border-l-4 border-orange-500 bg-orange-50 p-5">
              <p className="font-bold text-gray-900">
                Eligibility
              </p>
              <p className="mt-1 text-gray-600">
                Participants from Sivakasi only.
              </p>
            </div>
          </div>

<<<<<<< HEAD
          <div className="rounded-3xl bg-gradient-to-br from-orange-100 to-blue-100 p-8 text-center sm:p-10">
            <div className="text-7xl">
              🏃‍♂️
            </div>
=======
          <div className="rounded-3xl bg-gradient-to-br from-orange-100 to-blue-100 p-10 text-center">
            <div className="text-7xl">🏃‍♂️</div>
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952

            <h3 className="mt-6 text-2xl font-extrabold text-blue-900">
              RUN TOGETHER
            </h3>

            <p className="mt-3 text-lg text-gray-700">
              Stay Healthy. Stay Active. Make Every Step Count.
            </p>
          </div>

        </div>
      </section>

      {/* Categories - Loaded from Neon Database */}
<<<<<<< HEAD
      <section
        id="categories"
        className="bg-gray-50 px-4 py-14 sm:px-6 sm:py-20"
      >
=======
      <section id="categories" className="bg-gray-50 px-6 py-20">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="font-bold uppercase tracking-widest text-orange-500">
              Find Your Challenge
            </p>

<<<<<<< HEAD
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
=======
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
              Race Categories
            </h2>

            <p className="mt-4 text-gray-600">
              Select your category and get ready to run!
            </p>
          </div>

          <RaceCategories />

        </div>
      </section>

      {/* Venue Section */}
<<<<<<< HEAD
      <section
        id="venue"
        className="px-4 py-14 sm:px-6 sm:py-20"
      >
=======
      <section id="venue" className="px-6 py-20">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
        <div className="mx-auto max-w-5xl text-center">

          <p className="font-bold uppercase tracking-widest text-orange-500">
            Event Venue
          </p>

<<<<<<< HEAD
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Join Us at Satchiyapuram
          </h2>

          <div className="mt-8 rounded-3xl border bg-white p-5 shadow-sm sm:p-8">

            <div className="text-5xl">
              📍
            </div>
=======
          <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
            Join Us at Satchiyapuram
          </h2>

          <div className="mt-8 rounded-3xl border bg-white p-8 shadow-sm">

            <div className="text-5xl">📍</div>
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952

            <h3 className="mt-4 text-xl font-bold">
              SCMS Girls Higher Secondary School
            </h3>

            <p className="mt-2 text-gray-600">
              Satchiyapuram, Sivakasi
            </p>

<<<<<<< HEAD
            <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-semibold">
=======
            <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm font-semibold">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952

              <span className="rounded-full bg-blue-50 px-5 py-3 text-blue-800">
                09 January 2027
              </span>

              <span className="rounded-full bg-orange-50 px-5 py-3 text-orange-700">
                Reporting: 5:30 AM
              </span>

            </div>
          </div>

        </div>
      </section>

      {/* Registration Call to Action */}
<<<<<<< HEAD
      <section className="bg-blue-950 px-4 py-14 text-center text-white sm:px-6 sm:py-16">

        <h2 className="text-3xl font-extrabold sm:text-4xl">
=======
      <section className="bg-blue-950 px-6 py-16 text-center text-white">

        <h2 className="text-3xl font-extrabold md:text-4xl">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
          Are You Ready to Run?
        </h2>

        <p className="mt-4 text-blue-200">
          Be a part of Sivakasi Marathon 2027!
        </p>

        <a
          href="/register"
<<<<<<< HEAD
          className="mt-8 inline-block rounded-full bg-orange-500 px-8 py-4 font-extrabold text-white hover:bg-orange-600 sm:px-10"
=======
          className="mt-8 inline-block rounded-full bg-orange-500 px-10 py-4 font-extrabold text-white hover:bg-orange-600"
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
        >
          REGISTER NOW →
        </a>

      </section>

      {/* Footer */}
<<<<<<< HEAD
      <footer className="bg-gray-950 px-4 py-10 text-center text-gray-300 sm:px-6">
=======
      <footer className="bg-gray-950 px-6 py-10 text-center text-gray-300">
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952

        <h3 className="text-xl font-bold text-white">
          SIVAKASI MARATHON 2027
        </h3>

        <p className="mt-3 text-sm">
          Organised by YMCA, Sivakasi & CSI St. Peter's Church, Sivakasi
        </p>

        {/* Administration Links */}
<<<<<<< HEAD
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm sm:gap-6">

          <a
            href="/admin/login"
            className="hover:text-orange-400"
          >
            Admin
=======
        <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm">

          <a
            href="/admin/dashboard"
            className="hover:text-orange-400"
          >
            Main Admin Dashboard
>>>>>>> 78dd3eb6e7bf37534ef4e1f5bf7e93d4b0c83952
          </a>

          <a
            href="/school-admin/upload"
            className="hover:text-orange-400"
          >
            School Admin - Upload
          </a>

          <a
            href="/school-admin/students"
            className="hover:text-orange-400"
          >
            Registered Students
          </a>

          <a
            href="/school-admin/manage-schools"
            className="hover:text-orange-400"
          >
            School Management
          </a>

        </div>

        <p className="mt-5 text-xs text-gray-500">
          © 2027 Sivakasi Marathon. All Rights Reserved.
        </p>

      </footer>

    </main>
  );
}
