import p5 from 'p5'
import { Delaunay } from 'd3-delaunay'

const sketch = (p) => {
  let points = []
  let voronoi
  let time = 0

  p.setup = () => {
    p.createCanvas(p.windowWidth, p.windowHeight)
    generatePoints()
  }

  function generatePoints() {
    points = []
    for (let i = 0; i < 50; i++) {
      points.push([p.random(p.width), p.random(p.height)])
    }
  }

  p.draw = () => {
    p.background(255) // white background
    time += 0.02

    // Update points for morphing
    for (let i = 0; i < points.length; i++) {
      let [x, y] = points[i]
      let noiseX = p.noise(i * 0.1, time) * 4 - 2
      let noiseY = p.noise(i * 0.1 + 100, time) * 4 - 2
      points[i] = [x + noiseX, y + noiseY]
      // Keep within bounds
      points[i][0] = p.constrain(points[i][0], 0, p.width)
      points[i][1] = p.constrain(points[i][1], 0, p.height)
    }

    voronoi = Delaunay.from(points).voronoi([0, 0, p.width, p.height])

    // Relax points towards centroids to stabilize cell sizes
    for (let i = 0; i < points.length; i++) {
      let cell = voronoi.cellPolygon(i)
      if (cell) {
        let sumX = 0, sumY = 0
        for (let vertex of cell) {
          sumX += vertex[0]
          sumY += vertex[1]
        }
        let centroidX = sumX / cell.length
        let centroidY = sumY / cell.length
        points[i][0] += (centroidX - points[i][0]) * 0.05
        points[i][1] += (centroidY - points[i][1]) * 0.05
        // Keep within bounds
        points[i][0] = p.constrain(points[i][0], 0, p.width)
        points[i][1] = p.constrain(points[i][1], 0, p.height)
      }
    }

    // Recompute voronoi after relaxation
    voronoi = Delaunay.from(points).voronoi([0, 0, p.width, p.height])

    p.colorMode(p.HSB, 360, 100, 100)

    // Draw base shades of brown
    for (let i = 0; i < points.length; i++) {
      let cell = voronoi.cellPolygon(i)
      if (cell) {
        let brownHue = 15 + (i * 5) % 20 // varying reddish brown shades
        p.fill(brownHue, 60, 25) // darker reddish brown shades
        p.stroke(0) // black edges
        p.strokeWeight(1)
        p.beginShape()
        for (let vertex of cell) {
          p.vertex(vertex[0], vertex[1])
        }
        p.endShape(p.CLOSE)
      }
    }

    // Draw iridescent fluid highlights with many layers for soft edges
    p.colorMode(p.HSB, 360, 100, 100)
    for (let i = 0; i < points.length; i++) {
      let cell = voronoi.cellPolygon(i)
      if (cell) {
        // Use the point position as center for smooth scaling
        let centroidX = points[i][0]
        let centroidY = points[i][1]

        // Angle from center for iridescence
        let angle = p.atan2(centroidY - p.height / 2, centroidX - p.width / 2)
        let hue = p.map(angle, -p.PI, p.PI, 0, 360)
        let saturation = 100
        let brightness = 80

        // Scale factor for fluid effect
        let baseScale = 0.4 + p.sin(time + i * 0.3) * 0.2

        p.noStroke()
        // Draw layers for smooth gradient effect with slow fluxing opacity
        for (let factor = 1; factor > 0.2; factor -= 0.08) {
          let currentScale = baseScale * factor
          let baseAlpha = (factor - 0.2) / 0.8 * 0.3 // alpha from 0.3 to 0
          let flux = 0.5 + 0.5 * p.sin(time + i * 0.5) // fluxing factor
          let currentAlpha = baseAlpha * flux

          p.fill(hue, saturation, brightness, currentAlpha)
          p.beginShape()
          for (let vertex of cell) {
            let scaledX = centroidX + (vertex[0] - centroidX) * currentScale
            let scaledY = centroidY + (vertex[1] - centroidY) * currentScale
            p.vertex(scaledX, scaledY)
          }
          p.endShape(p.CLOSE)
        }
      }
    }
    p.colorMode(p.RGB)

    p.colorMode(p.RGB)
  }

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight)
    generatePoints()
  }
}

new p5(sketch)