// orientation shift per Math.PI/2 or 90 deg, counter clockwise
// unit is per radius
// https://editor.p5js.org/e.kezia/sketches/raK4t5-BD
let letters = {
   a: [
      {
         type: 'circle',
         orientation: 0,
         shift: {
            x: 0,
            y: 0,
         },
         unit: 1,
      }, 
      {
         type: 'line',
         orientation: 0,
         shift: {
            x: 1,
            y: 0,
         },
         unit: 2
      }
   ],
   e: [
      {
         type: 'line',
         orientation: 1,
         shift: {
            x: 0,
            y: 1,
         },
         unit: 2,
      }, 
      {
         type: 'circle',
         orientation: 1,
         shift: {
            x: 1,
            y: 0,
         },
         unit: .5
      },
      {
         type: 'circle',
         orientation: -1,
         shift: {
            x: 1,
            y: 0,
         },
         unit: .25
      }
   ],
   i: [
      {
         type: 'line',
         orientation: 0,
         shift: {
            x: .5,
            y: 0,
         },
         unit: 2
      },
   ],
   k: [
      {
         type: 'line',
         orientation: 0,
         shift: {
            x: 0,
            y: -1,
         },
         unit: 3
      },
      {
         type: 'circle',
         orientation: 0,
         shift: {
            x: 1,
            y: 0,
         },
         unit: .5,
      }, 
   ],
   
   z: [
      {
         type: 'line',
         orientation: 1,
         shift: {
            x: 0,
            y: 0,
         },
         unit: 2,
      }, 
      {
         type: 'line',
         orientation: -.5,
         shift: {
            x: 2,
            y: 0,
         },
         unit: 3,
      },
      {
         type: 'line',
         orientation: 1,
         shift: {
            x: 0,
            y: 2,
         },
         unit: 2,
      },
   ]

}
