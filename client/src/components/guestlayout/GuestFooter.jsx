// GuestFooter.jsx - Complete file with proper default export
import React from "react";

function GuestFooter() {
  const footerLinks = {
    product: {
      title: "Product",
      icon: "🚀",
      links: [
        { label: "Features", href: "#features" },
        { label: "Pricing", href: "#pricing" },
        { label: "Changelog", href: "#changelog" },
        { label: "Integrations", href: "#integrations" },
        { label: "API Documentation", href: "#api" },
      ],
    },
    resources: {
      title: "Resources",
      icon: "📚",
      links: [
        { label: "Documentation", href: "#docs" },
        { label: "Blog", href: "#blog" },
        { label: "Tutorials", href: "#tutorials" },
        { label: "Templates", href: "#templates" },
        { label: "Community", href: "#community" },
      ],
    },
    company: {
      title: "Company",
      icon: "🏢",
      links: [
        { label: "About Us", href: "#about" },
        { label: "Careers", href: "#careers" },
        { label: "Contact", href: "#contact" },
        { label: "Partners", href: "#partners" },
        { label: "Press Kit", href: "#press" },
      ],
    },
    legal: {
      title: "Legal",
      icon: "⚖️",
      links: [
        { label: "Privacy Policy", href: "#privacy" },
        { label: "Terms of Service", href: "#terms" },
        { label: "Cookie Policy", href: "#cookies" },
        { label: "GDPR", href: "#gdpr" },
        { label: "Security", href: "#security" },
      ],
    },
  };

  const socialLinks = [
    { icon: "🐦", label: "Twitter", href: "#" },
    { icon: "💼", label: "LinkedIn", href: "#" },
    { icon: "📘", label: "Facebook", href: "#" },
    { icon: "📸", label: "Instagram", href: "#" },
    { icon: "🎮", label: "Discord", href: "#" },
    { icon: "▶️", label: "YouTube", href: "#" },
    { icon: "🐙", label: "GitHub", href: "#" },
  ];

  const trustBadges = [
    { value: "99.9%", label: "Uptime" },
    { value: "256-bit", label: "Encryption" },
    { value: "SOC 2", label: "Compliant" },
    { value: "GDPR", label: "Ready" },
  ];

  return (
    <>
      <style>{`
        @keyframes footerFadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes footerPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes footerGlow {
          0%, 100% { box-shadow: 0 0 5px rgba(201, 168, 76, 0.2); }
          50% { box-shadow: 0 0 20px rgba(201, 168, 76, 0.4); }
        }
        @keyframes footerBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .footer-link {
          position: relative;
          display: inline-block;
          padding: 4px 0;
          cursor: pointer;
        }
        .footer-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 0;
          height: 1.5px;
          background: linear-gradient(90deg, #C9A84C, #A68A30);
          transition: width 0.3s ease;
        }
        .footer-link:hover::after {
          width: 100%;
        }
        .footer-link:hover {
          color: #C9A84C !important;
          transform: translateX(4px);
        }
        .social-icon:hover {
          background: rgba(201, 168, 76, 0.2) !important;
          border-color: #C9A84C !important;
          transform: translateY(-3px);
          animation: footerBounce 0.5s ease;
        }
      `}</style>

      <footer
        style={{
          background: "linear-gradient(180deg, #5C4033 0%, #3D2A1F 50%, #2C1D14 100%)",
          color: "#F0E6C8",
          position: "relative",
          overflow: "hidden",
          marginTop: "4rem",
        }}
      >
        {/* Top decorative gradient line */}
        <div
          style={{
            height: 4,
            background: "linear-gradient(90deg, #C9A84C, #F0E6C8, #C9A84C, #F0E6C8, #C9A84C)",
            opacity: 0.6,
          }}
        />

        {/* Background decorations */}
        <div
          style={{
            position: "absolute",
            top: -100,
            left: -100,
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(201, 168, 76, 0.05) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -50,
            right: -50,
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(240, 230, 200, 0.03) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        {/* Main Footer Content */}
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "4rem 2rem 2rem",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Newsletter Section */}
          <div
            style={{
              background: "linear-gradient(135deg, rgba(201, 168, 76, 0.15), rgba(240, 230, 200, 0.1))",
              border: "1px solid rgba(201, 168, 76, 0.3)",
              borderRadius: 20,
              padding: "2.5rem",
              marginBottom: "3rem",
              backdropFilter: "blur(10px)",
              animation: "footerFadeUp 0.6s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 24,
              }}
            >
              <div style={{ flex: "1 1 300px" }}>
                <h3
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: "#F0E6C8",
                    margin: "0 0 8px",
                    letterSpacing: "-0.3px",
                  }}
                >
                  📬 Stay in the loop
                </h3>
                <p
                  style={{
                    fontSize: 14,
                    color: "#B8A88A",
                    margin: 0,
                    lineHeight: 1.6,
                  }}
                >
                  Get the latest updates, tips, and exclusive content delivered straight to your inbox.
                </p>
              </div>
              <div style={{ flex: "1 1 350px" }}>
                <form
                  onSubmit={(e) => e.preventDefault()}
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
                    <input
                      type="email"
                      placeholder="Enter your email address"
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: "14px 18px",
                        paddingRight: "40px",
                        borderRadius: 12,
                        border: "2px solid rgba(201, 168, 76, 0.3)",
                        background: "rgba(255, 253, 247, 0.1)",
                        color: "#F0E6C8",
                        fontSize: 14,
                        outline: "none",
                        fontFamily: "'Inter', sans-serif",
                        transition: "all 0.3s ease",
                        backdropFilter: "blur(5px)",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#C9A84C";
                        e.target.style.boxShadow = "0 0 0 4px rgba(201, 168, 76, 0.1)";
                        e.target.style.background = "rgba(255, 253, 247, 0.15)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(201, 168, 76, 0.3)";
                        e.target.style.boxShadow = "none";
                        e.target.style.background = "rgba(255, 253, 247, 0.1)";
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        right: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        fontSize: 18,
                        pointerEvents: "none",
                      }}
                    >
                      ✉️
                    </span>
                  </div>
                  <button
                    type="submit"
                    style={{
                      padding: "14px 28px",
                      borderRadius: 12,
                      border: "none",
                      background: "linear-gradient(135deg, #C9A84C, #A68A30)",
                      color: "#FFF",
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      whiteSpace: "nowrap",
                      boxShadow: "0 4px 15px rgba(201, 168, 76, 0.3)",
                      letterSpacing: "0.3px",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = "translateY(-2px)";
                      e.target.style.boxShadow = "0 8px 25px rgba(201, 168, 76, 0.5)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow = "0 4px 15px rgba(201, 168, 76, 0.3)";
                    }}
                  >
                    Subscribe →
                  </button>
                </form>
                <p
                  style={{
                    fontSize: 11,
                    color: "#8B7355",
                    margin: "8px 0 0",
                  }}
                >
                  No spam, unsubscribe anytime. Read our{" "}
                  <a href="#privacy" style={{ color: "#C9A84C", textDecoration: "underline" }}>
                    privacy policy
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Links Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 32,
              marginBottom: "3rem",
            }}
          >
            {/* Brand Column */}
            <div style={{ animation: "footerFadeUp 0.6s ease 0.1s both" }}>
              {/* Logo */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #C9A84C, #A68A30)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 15px rgba(201, 168, 76, 0.3)",
                    animation: "footerGlow 2s infinite",
                  }}
                >
                  <span style={{ color: "#FFF", fontSize: 20 }}>📋</span>
                </div>
                <div>
                  <span
                    style={{
                      fontWeight: 800,
                      fontSize: 18,
                      color: "#F0E6C8",
                      letterSpacing: "-0.3px",
                    }}
                  >
                    ResumeScreen
                  </span>
                </div>
              </div>

              {/* Description */}
              <p
                style={{
                  fontSize: 13,
                  color: "#B8A88A",
                  lineHeight: 1.8,
                  margin: "0 0 20px",
                }}
              >
                Smart resume screening platform that helps recruiters and job seekers match perfectly. 
                Analyze resumes with intelligent keyword matching and get instant scores.
              </p>

              {/* Trust Badges */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 8,
                  marginBottom: 20,
                }}
              >
                {trustBadges.map((badge, index) => (
                  <div
                    key={index}
                    style={{
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: 10,
                      padding: "10px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#C9A84C",
                      }}
                    >
                      {badge.value}
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#8B7355",
                        fontWeight: 500,
                      }}
                    >
                      {badge.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Social Links */}
              <div>
                <p
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#B8A88A",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    marginBottom: 10,
                  }}
                >
                  Follow us
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {socialLinks.map((social, index) => (
                    <a
                      key={index}
                      href={social.href}
                      title={social.label}
                      className="social-icon"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        border: "1px solid rgba(201, 168, 76, 0.3)",
                        background: "rgba(255, 255, 255, 0.05)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 16,
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        textDecoration: "none",
                        color: "#F0E6C8",
                      }}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Link Columns */}
            {Object.values(footerLinks).map((section, sectionIndex) => (
              <div
                key={sectionIndex}
                style={{
                  animation: `footerFadeUp 0.6s ease ${0.2 + sectionIndex * 0.1}s both`,
                }}
              >
                <h4
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "#F0E6C8",
                    margin: "0 0 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    letterSpacing: "0.3px",
                  }}
                >
                  <span>{section.icon}</span>
                  {section.title}
                </h4>
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a
                        href={link.href}
                        className="footer-link"
                        style={{
                          fontSize: 13,
                          color: "#B8A88A",
                          textDecoration: "none",
                          transition: "all 0.3s ease",
                          display: "inline-block",
                        }}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              borderTop: "1px solid rgba(201, 168, 76, 0.2)",
              paddingTop: "1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div style={{ fontSize: 12, color: "#8B7355" }}>
              © {new Date().getFullYear()} ResumeScreen. All rights reserved.
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <a href="#privacy" style={{ fontSize: 12, color: "#8B7355", textDecoration: "none", transition: "color 0.3s ease" }}
                onMouseEnter={(e) => e.target.style.color = "#C9A84C"}
                onMouseLeave={(e) => e.target.style.color = "#8B7355"}>
                Privacy
              </a>
              <a href="#terms" style={{ fontSize: 12, color: "#8B7355", textDecoration: "none", transition: "color 0.3s ease" }}
                onMouseEnter={(e) => e.target.style.color = "#C9A84C"}
                onMouseLeave={(e) => e.target.style.color = "#8B7355"}>
                Terms
              </a>
              <a href="#cookies" style={{ fontSize: 12, color: "#8B7355", textDecoration: "none", transition: "color 0.3s ease" }}
                onMouseEnter={(e) => e.target.style.color = "#C9A84C"}
                onMouseLeave={(e) => e.target.style.color = "#8B7355"}>
                Cookies
              </a>
              <a href="#sitemap" style={{ fontSize: 12, color: "#8B7355", textDecoration: "none", transition: "color 0.3s ease" }}
                onMouseEnter={(e) => e.target.style.color = "#C9A84C"}
                onMouseLeave={(e) => e.target.style.color = "#8B7355"}>
                Sitemap
              </a>
            </div>
          </div>

          {/* Made with love */}
          <div
            style={{
              textAlign: "center",
              marginTop: "2rem",
              paddingTop: "1.5rem",
              borderTop: "1px solid rgba(201, 168, 76, 0.1)",
            }}
          >
            <p
              style={{
                fontSize: 12,
                color: "#8B7355",
                margin: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              Made with
              <span style={{ animation: "footerPulse 1.5s infinite", display: "inline-block" }}>
                ❤️
              </span>
              by the ResumeScreen team
              <span style={{ margin: "0 8px", color: "#5C4033" }}>•</span>
              <a href="#" style={{ color: "#8B7355", textDecoration: "none", transition: "color 0.3s ease" }}
                onMouseEnter={(e) => e.target.style.color = "#C9A84C"}
                onMouseLeave={(e) => e.target.style.color = "#8B7355"}>
                🌍 English (US)
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button */}
      <a
        href="#top"
        style={{
          position: "fixed",
          bottom: 32,
          right: 32,
          width: 48,
          height: 48,
          borderRadius: 14,
          border: "2px solid rgba(201, 168, 76, 0.3)",
          background: "rgba(92, 64, 51, 0.9)",
          backdropFilter: "blur(10px)",
          color: "#C9A84C",
          fontSize: 20,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999,
          transition: "all 0.3s ease",
          textDecoration: "none",
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
          animation: "footerGlow 2s infinite",
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = "translateY(-3px)";
          e.target.style.boxShadow = "0 8px 25px rgba(201, 168, 76, 0.3)";
          e.target.style.background = "rgba(92, 64, 51, 1)";
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = "translateY(0)";
          e.target.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.2)";
          e.target.style.background = "rgba(92, 64, 51, 0.9)";
        }}
        title="Back to top"
      >
        ↑
      </a>
    </>
  );
}

// IMPORTANT: Default export
export default GuestFooter;