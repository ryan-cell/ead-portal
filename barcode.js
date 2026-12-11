(() => {
  const patterns = Object.freeze({
    "0": "000110100", "1": "100100001", "2": "001100001", "3": "101100000",
    "4": "000110001", "5": "100110000", "6": "001110000", "7": "000100101",
    "8": "100100100", "9": "001100100", A: "100001001", B: "001001001",
    C: "101001000", D: "000011001", E: "100011000", F: "001011000",
    G: "000001101", H: "100001100", I: "001001100", J: "000011100",
    K: "100000011", L: "001000011", M: "101000010", N: "000010011",
    O: "100010010", P: "001010010", Q: "000000111", R: "100000110",
    S: "001000110", T: "000010110", U: "110000001", V: "011000001",
    W: "111000000", X: "010010001", Y: "110010000", Z: "011010000",
    "-": "010000101", "*": "010010100"
  });

  function toSvg(value) {
    const text = String(value || "").trim().toUpperCase();
    if (!/^ERF-\d+-\d{2}$/.test(text)) {
      throw new Error("The control number cannot be encoded as a barcode.");
    }

    const characters = `*${text}*`;
    const quietZone = 10;
    const barHeight = 38;
    let cursor = quietZone;
    const bars = [];

    for (const character of characters) {
      const pattern = patterns[character];
      for (let index = 0; index < pattern.length; index += 1) {
        const width = pattern[index] === "1" ? 2 : 1;
        if (index % 2 === 0) {
          bars.push(`<rect x="${cursor}" y="2" width="${width}" height="${barHeight}"/>`);
        }
        cursor += width;
      }
      cursor += 1;
    }

    const width = cursor + quietZone - 1;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 42" role="img" aria-label="Code 39 barcode for examination request"><rect width="${width}" height="42" fill="#fff"/><g fill="#101b32">${bars.join("")}</g></svg>`;
  }

  window.EADBarcode = Object.freeze({ toSvg });
})();
