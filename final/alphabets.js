// 5 wide x 7 tall pixel letters. "X" = a block, "." = empty.
// Usage: letters["K"]  or  letters[ch]
let letters = {
   "A": [".XXX.", "X...X", "X...X", "XXXXX", "X...X", "X...X", "X...X"],
   "B": ["XXXX.", "X...X", "X...X", "XXXX.", "X...X", "X...X", "XXXX."],
   "C": [".XXX.", "X...X", "X....", "X....", "X....", "X...X", ".XXX."],
   "D": ["XXXX.", "X...X", "X...X", "X...X", "X...X", "X...X", "XXXX."],
   "E": ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "XXXXX"],
   "F": ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "X...."],
   "G": [".XXX.", "X...X", "X....", "X.XXX", "X...X", "X...X", ".XXX."],
   "H": ["X...X", "X...X", "X...X", "XXXXX", "X...X", "X...X", "X...X"],
   "I": ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X..", "XXXXX"],
   "J": ["..XXX", "...X.", "...X.", "...X.", "...X.", "X..X.", ".XX.."],
   "K": ["X...X", "X..X.", "X.X..", "XX...", "X.X..", "X..X.", "X...X"],
   "L": ["X....", "X....", "X....", "X....", "X....", "X....", "XXXXX"],
   "M": ["X...X", "XX.XX", "X.X.X", "X.X.X", "X...X", "X...X", "X...X"],
   "N": ["X...X", "X...X", "XX..X", "X.X.X", "X..XX", "X...X", "X...X"],
   "O": [".XXX.", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
   "P": ["XXXX.", "X...X", "X...X", "XXXX.", "X....", "X....", "X...."],
   "Q": [".XXX.", "X...X", "X...X", "X...X", "X.X.X", "X..X.", ".XX.X"],
   "R": ["XXXX.", "X...X", "X...X", "XXXX.", "X.X..", "X..X.", "X...X"],
   "S": [".XXXX", "X....", "X....", ".XXX.", "....X", "....X", "XXXX."],
   "T": ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X..", "..X.."],
   "U": ["X...X", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
   "V": ["X...X", "X...X", "X...X", "X...X", "X...X", ".X.X.", "..X.."],
   "W": ["X...X", "X...X", "X...X", "X.X.X", "X.X.X", "X.X.X", ".X.X."],
   "X": ["X...X", "X...X", ".X.X.", "..X..", ".X.X.", "X...X", "X...X"],
   "Y": ["X...X", "X...X", ".X.X.", "..X..", "..X..", "..X..", "..X.."],
   "Z": ["XXXXX", "....X", "...X.", "..X..", ".X...", "X....", "XXXXX"],
};

// text -> array of wall targets [x, y], one per "X", centered on (ox, oy)
// 6 column
// 7 row letters, with 1 column gap between letters
let textToTargets = (text, cell, ox, oy) => {
   let out = [], width = text.length * 6 - 1;           // 5 columns + 1 gap per letter
   [...text.toUpperCase()].forEach((ch, n) => {
      (letters[ch] || []).forEach((row, r) => [...row].forEach((dot, c) => {
         if (dot == 'X')
            out.push([ ox + (n * 6 + c - (width - 1) / 2) * cell,
                       oy + (3 - r) * cell - .5], // -.5 to center on the wall
                     );
      }));
   });
   return out;
};

// calls onChange(text) each time the user types a letter, a space or Backspace
let listenForTyping = (start, maxLength, onChange) => {
   let text = start;
   addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;   // leave shortcuts alone
      if (e.key == 'Backspace') text = text.slice(0, -1);
      else if (/^[a-zA-Z ]$/.test(e.key) && text.length < maxLength) text += e.key.toUpperCase();
      else return;
      e.preventDefault();
      onChange(text);
   });
   onChange(text);
};
