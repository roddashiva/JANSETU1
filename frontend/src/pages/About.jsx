export default function About() {
  return (
    <div className="about-page">
      <h1>About JanSetu</h1>
      <p>
        JanSetu is a student-built smart tourism companion focused on one idea: India has far more to offer
        than its usual top-10 tourist lists. JanSetu helps travelers build a trip around their own interests,
        time, and budget -- and points them toward destinations most itineraries skip.
      </p>
      <h2>What JanSetu is not</h2>
      <p>It isn't a flight or hotel booking engine. Travel and cost figures are clearly labelled estimates.</p>
      <h2>Built with</h2>
      <ul>
        <li>React frontend, Node.js/Express backend</li>
        <li>OpenStreetMap + Leaflet for maps</li>
        <li>Free-tier weather API</li>
        <li>JWT-based authentication with hashed passwords</li>
      </ul>
    </div>
  );
}
