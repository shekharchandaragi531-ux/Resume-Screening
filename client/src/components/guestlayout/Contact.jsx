


function Contact() {
  

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: "10px",
    border: "1px solid var(--border)", backgroundColor: "var(--bg-input)",
    color: "var(--text-main)", fontSize: "14px", outline: "none",
    boxSizing: "border-box", transition: "border-color 0.2s",
  };

  return (
    <div style={{ color: "var(--text-main)" }}>

      <section style={{ textAlign: "center", padding: "96px 24px 64px", backgroundColor: "var(--bg-main)" }}>
        <span style={{ display: "inline-block", fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", color: "var(--primary)", backgroundColor: "var(--primary-light)", border: "1px solid var(--primary)", borderRadius: "999px", padding: "7px 18px", marginBottom: "24px" }}>
          Get In Touch
        </span>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: "900", color: "var(--text-main)", marginBottom: "20px", lineHeight: 1.12 }}>
          Let's build something<br />
          <span style={{ color: "var(--primary)" }}>great together</span>
        </h1>
        <p style={{ fontSize: "18px", color: "var(--text-muted)", maxWidth: "520px", margin: "0 auto", lineHeight: 1.8 }}>
          Have a project in mind? We would love to hear about it.
        </p>
      </section>

      <section style={{ padding: "32px 24px 96px" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "56px", alignItems: "start" }}>

          {/* Contact Info — shown for both React and MERN */}
          <div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "var(--text-main)", marginBottom: "28px" }}>Contact Information</h2>
            {[
              { icon: "📧", label: "Email", value: "hello@talentscout.com" },
              { icon: "📞", label: "Phone", value: "+1 (555) 000-0000" },
              { icon: "📍", label: "Location", value: "San Francisco, CA" },
              { icon: "🕒", label: "Hours", value: "Mon–Fri, 9am–6pm PST" },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", gap: "16px", marginBottom: "28px", alignItems: "flex-start" }}>
                <div style={{ width: "46px", height: "46px", backgroundColor: "var(--primary-light)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", flexShrink: 0 }}>
                  {item.icon}
                </div>
                <div>
                  <p style={{ fontSize: "11px", color: "var(--text-faint)", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "600" }}>{item.label}</p>
                  <p style={{ fontSize: "15px", color: "var(--text-main)", margin: 0, fontWeight: "500" }}>{item.value}</p>
                </div>
              </div>
            ))}

            
            {/* Map embed for React only */}
            <div style={{ marginTop: "32px", borderRadius: "16px", overflow: "hidden", border: "1px solid var(--border)" }}>
              <iframe
                title="Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.0858712645883!2d-122.41941548468163!3d37.77492977975938!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085809c6c8f4459%3A0xb10ed6d9b5050fa5!2sSan%20Francisco%2C%20CA!5e0!3m2!1sen!2sus!4v1620000000000!5m2!1sen!2sus"
                width="100%"
                height="280"
                style={{ border: 0, display: "block" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            
          </div>

          

        </div>
      </section>

    </div>
  );
}

export default Contact;
