const checklist = [
  "Auth API",
  "Deals API",
  "Preferences API",
  "Kiwi provider",
  "Scoring engine",
  "Cron pipeline",
  "Docker + Prisma"
];

export default function HomePage() {
  return (
    <main style={{ fontFamily: "sans-serif", padding: 32, lineHeight: 1.6 }}>
      <h1>Triptrick Backend</h1>
      <p>Backend phase for the flight deals discovery platform.</p>
      <ul>
        {checklist.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </main>
  );
}
