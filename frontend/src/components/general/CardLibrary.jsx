// src/components/CardLibrary.jsx
import React from "react";
import GenericCard from "./Card";
export default function CardLibrary({ items , title = "Items", buttonPurpose, clickFunction, seekId }) {
  if (!items.length)
    return <p style={{ padding: "1rem" }}>No items to display.</p>;

  return (
    <section style={{ padding: "1.5rem" }}>
      <h2 style={{ marginBottom: "1rem", color: "#444" }}>{title}</h2>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        {items.map((item, index) => (
          <GenericCard 
            key={index} data={item} 
            buttonPurpose = {buttonPurpose}
            clickFunction={clickFunction}
            seekId={seekId}
        />
          
        ))}
      </div>
    </section>
  );
}
