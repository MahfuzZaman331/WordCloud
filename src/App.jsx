import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import "./App.css";

export default function App() {
  const [text, setText] = useState("");
  const [words, setWords] = useState([]);
  const svgRef = useRef();

  const processText = (input) => {
    const counts = {};
    input
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .forEach((w) => {
        if (w) counts[w] = (counts[w] || 0) + 1;
      });

    const top = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));

    setWords(top);
  };

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const width = 640;
    const height = 360;

    svg.attr("width", width).attr("height", height);

    const maxCount = d3.max(words, (d) => d.count) || 1;
    const fontScale = d3.scaleLinear().domain([1, maxCount]).range([20, 72]);
    const xScale = d3
      .scaleLinear()
      .domain([0, Math.max(1, words.length - 1)])
      .range([80, width - 80]);
    const yScale = d3
      .scaleLinear()
      .domain([0, Math.max(1, words.length - 1)])
      .range([100, height - 80]);

    const color = d3.scaleOrdinal(d3.schemeCategory10);

    const sel = svg.selectAll("text.word").data(words, (d) => d.word);

    sel
      .enter()
      .append("text")
      .attr("class", "word")
      .attr("x", (d, i) => xScale(i))
      .attr("y", height / 2)
      .attr("text-anchor", "middle")
      .attr("fill", (d) => color(d.word))
      .style("font-size", 0)
      .text((d) => d.word)
      .transition()
      .duration(900)
      .style("font-size", (d) => `${fontScale(d.count)}px`);

    sel
      .transition()
      .duration(900)
      .attr("x", (d, i) => xScale(i))
      .attr("y", (d, i) => yScale(i))
      .style("font-size", (d) => `${fontScale(d.count)}px`);

    sel.exit().remove();
  }, [words]);

  return (
    <div className="wrap">
      <h2>Dynamic Word Cloud Generator</h2>
      <textarea
        value={text}
        onChange={(e) => {
          const v = e.target.value;
          setText(v);
          processText(v);
        }}
        placeholder="Type or paste your text here..."
      />
      <button onClick={() => processText(text)}>Generate WordCloud</button>

      <svg ref={svgRef} />
      <p className="hint">
        Top 5 words are shown. Size reflects frequency. On first render, only
        size animates; on updates, size and position animate.
      </p>
    </div>
  );
}
