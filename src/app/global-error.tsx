"use client";

const GlobalError = () => {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "4rem 1.5rem", textAlign: "center" }}>
        <h1>The dashboard could not start</h1>
        <p>Reload the page to try again.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </body>
    </html>
  );
};

export default GlobalError;
