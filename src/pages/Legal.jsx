import Footer from '../components/Footer.jsx'

function Layout({ title, children }) {
  return (
    <main className="min-h-screen bg-[#05070f] px-5 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl">
        <a href="#/" className="btn-ghost inline-block rounded-lg px-2 py-1 text-sm text-violet-300">
          ← Back to home
        </a>
        <h1 className="gradient-text animate-in mt-4 text-4xl font-bold">{title}</h1>
        <div className="animate-in-delay mt-8 space-y-6 text-sm leading-relaxed text-slate-300">
          {children}
        </div>
        <Footer />
      </div>
    </main>
  )
}

function Section({ heading, children }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold text-white">{heading}</h2>
      <p>{children}</p>
    </section>
  )
}

export function Terms() {
  return (
    <Layout title="Terms & Conditions">
      <Section heading="1. Acceptance">
        By using PhotoQR, you agree to these terms. If you do not agree, do not use the service.
      </Section>
      <Section heading="2. What this service does">
        PhotoQR stores photos and videos you upload and generates a QR code that opens a public
        gallery. Anyone who has the QR code or the link can view and download the files in that
        gallery without signing in.
      </Section>
      <Section heading="3. Your responsibility">
        Upload only content you own or have permission to share. Do not upload private, sensitive,
        unlawful, or harmful material. You are responsible for what you upload and for who you
        share the QR code with.
      </Section>
      <Section heading="4. Acceptable use">
        Do not use the service to distribute malware, violate anyone's rights, or overload the
        infrastructure. We may remove content or block access that puts the service or others at
        risk.
      </Section>
      <Section heading="5. Availability">
        The service is provided as-is, without guarantees of uptime or permanent storage. Files may
        be removed to keep the service operational.
      </Section>
      <Section heading="6. Changes">
        These terms may change. Continued use after a change means you accept the updated terms.
      </Section>
      <Section heading="7. Contact">
        Questions: shivamkr8135@gmail.com
      </Section>
    </Layout>
  )
}

export function Privacy() {
  return (
    <Layout title="Privacy Policy">
      <Section heading="1. Data we store">
        We store only the photos and videos you upload, the event name, and the event ID. Files are
        kept in Supabase Storage. No accounts or personal profiles are created.
      </Section>
      <Section heading="2. Public access">
        A gallery is public if someone has its QR code or link. Anyone with that link can view and
        download the files. Do not put sensitive information inside your uploads.
      </Section>
      <Section heading="3. Cookies and tracking">
        PhotoQR does not use advertising cookies or user tracking. The app can be installed as a
        PWA and caches its interface on your device for offline use.
      </Section>
      <Section heading="4. Sharing">
        We do not sell your data. Files are served directly from storage to visitors who open the
        gallery link.
      </Section>
      <Section heading="5. Removal">
        To remove content, contact shivamkr8135@gmail.com with the event ID. You can also delete
        files directly in your own storage bucket if you manage it.
      </Section>
      <Section heading="6. Security">
        Uploads are restricted to images and videos with a 50 MB limit, event IDs are sanitized, and
        access is controlled by storage policies. No system is completely secure, so share links
        carefully.
      </Section>
    </Layout>
  )
}
