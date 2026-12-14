// USA track: the Fairfax County Public Schools (FCPS) year at a glance for elementary math,
// which follows the Virginia Standards of Learning. Each unit lists the skills that practise it
// as [skill id, first level, last level] (levels count from 0), plus anything the app can't practise.
// Source pages: https://www.fcps.edu/academics/elementary/<grade>/year-at-a-glance/math (read Dec 2026).

const SLUG = ['kindergarten', 'first-grade', 'second-grade', 'third-grade', 'fourth-grade', 'fifth-grade', 'sixth-grade'];
export const fcpsUrl = (g) => `https://www.fcps.edu/academics/elementary/${SLUG[g]}/year-at-a-glance/math`;

const U = (q, title, skills, gap) => ({ q, title, skills, gap });

export const FCPS = {
  0: [
    U(1, 'Unit 1: Building Community', [['counting', 0, 1], ['calendar', 0, 1], ['bar-graphs', 0, 0]], 'Repeating patterns with objects and colors'),
    U(1, 'Unit 2: Objects and Their Attributes', [['shapes', 0, 0], ['counting', 0, 0]], 'Sorting objects by size, color or shape'),
    U(2, 'Unit 3: Introduction to Numeracy', [['counting', 0, 1], ['number-bonds', 0, 0]]),
    U(2, 'Unit 4: Plane Figures and Patterns', [['shapes', 0, 0]], 'Building shapes from straws or sticks'),
    U(3, 'Unit 5: Exploring Numeracy (to 30)', [['counting', 0, 2], ['number-bonds', 0, 0], ['addition', 0, 0], ['subtraction', 0, 0], ['word-problems', 0, 0]]),
    U(3, 'Unit 6: Measurement', [], 'Comparing length, height, weight and capacity directly (longer, heavier, holds more)'),
    U(3, 'Unit 7: Expanding Numeracy (to 50)', [['counting', 2, 3], ['compare-numbers', 0, 0]]),
    U(4, 'Unit 8: The Data Cycle', [['bar-graphs', 0, 0], ['calendar', 0, 1]], 'Collecting your own data'),
    U(4, 'Unit 9: Fluency with Numbers (to 100)', [['counting', 0, 3], ['number-bonds', 0, 0], ['addition', 0, 0], ['subtraction', 0, 0]]),
  ],
  1: [
    U(1, 'Unit 1: Building Community Through the Data Cycle', [['bar-graphs', 0, 0], ['calendar', 0, 3]], 'Sorting by one or two attributes'),
    U(1, 'Unit 2: Counting and Number, Part 1', [['counting', 3, 4], ['place-value', 0, 0], ['compare-numbers', 0, 0], ['patterns', 0, 0]]),
    U(1, 'Unit 3: Addition and Subtraction, Part 1', [['number-bonds', 0, 1], ['addition', 0, 1], ['subtraction', 0, 1], ['missing-number', 0, 0], ['word-problems', 0, 0]]),
    U(2, 'Unit 4: Sorting and Classifying Objects', [['shapes', 0, 0], ['bar-graphs', 0, 0]], 'Combining shapes to make bigger shapes'),
    U(2, 'Unit 5: Counting and Number, Part 2', [['counting', 3, 4], ['place-value', 0, 0], ['coins', 0, 0], ['compare-numbers', 0, 0]], 'Measuring with non-standard units like paper clips'),
    U(3, 'Unit 6: Addition and Subtraction, Part 2', [['number-bonds', 1, 1], ['addition', 1, 1], ['subtraction', 1, 1], ['word-problems', 0, 0]]),
    U(3, 'Unit 7: Analyzing Shapes, Fractions, and Patterns', [['shapes', 0, 0], ['fraction-basics', 0, 0], ['patterns', 0, 0], ['bar-graphs', 0, 0]]),
    U(3, 'Unit 8: Counting and Number, Part 3', [['counting', 3, 4], ['coins', 0, 0], ['compare-numbers', 0, 0], ['place-value', 0, 0]]),
    U(4, 'Unit 9: Addition and Subtraction, Part 3', [['addition', 0, 1], ['subtraction', 0, 1], ['missing-number', 0, 0], ['word-problems', 0, 0]]),
    U(4, 'Unit 10: Time', [['time', 0, 0], ['calendar', 2, 3]]),
  ],
  2: [
    U(1, 'Unit 1: Building Community Through the Data Cycle', [['bar-graphs', 0, 1], ['counting', 4, 4]], 'Making pictographs with a key'),
    U(1, 'Unit 2: Addition and Subtraction (to 20), Part 1', [['addition', 1, 1], ['subtraction', 1, 1], ['number-bonds', 1, 1], ['missing-number', 0, 0], ['word-problems', 0, 0]]),
    U(1, 'Unit 3: Thinking Flexibly to 120', [['counting', 4, 5], ['place-value', 0, 1], ['compare-numbers', 0, 1], ['patterns', 0, 1], ['rounding', 0, 0], ['coins', 1, 2]]),
    U(2, 'Unit 4: Measurement', [['time', 1, 1]], 'Measuring with a ruler, scale and measuring cup'),
    U(2, 'Unit 5: Addition and Subtraction (to 100), Part 2', [['rounding', 0, 0], ['addition', 2, 3], ['subtraction', 2, 3], ['number-bonds', 2, 3], ['word-problems', 0, 2], ['coins', 1, 2]]),
    U(2, 'Unit 6: Geometry', [['shapes', 0, 1], ['fraction-basics', 0, 0]], 'Lines of symmetry and nets of solids'),
    U(3, 'Unit 7: Thinking Flexibly with Numbers to 999', [['place-value', 1, 1], ['compare-numbers', 1, 1], ['counting', 4, 4], ['coins', 2, 2], ['bar-graphs', 0, 1], ['patterns', 0, 1]]),
    U(3, 'Unit 8: Addition and Subtraction (with Data), Part 3', [['addition', 2, 3], ['subtraction', 2, 3], ['missing-number', 1, 1], ['bar-graphs', 1, 1], ['word-problems', 0, 2]]),
    U(4, 'Unit 9: Fractions', [['fraction-basics', 0, 2]]),
    U(4, 'Unit 10: Addition and Subtraction, Part 4', [['addition', 2, 3], ['subtraction', 2, 3], ['bar-graphs', 1, 1], ['patterns', 1, 1]]),
  ],
  3: [
    U(1, 'Unit 1: Building Community Through the Data Cycle', [['bar-graphs', 0, 2], ['word-problems', 0, 0]], 'Making pictographs and bar graphs from your own data'),
    U(1, 'Unit 2: Place Value / Addition and Subtraction, Part 1', [['place-value', 1, 3], ['compare-numbers', 1, 2], ['rounding', 1, 1], ['addition', 4, 4], ['subtraction', 4, 4], ['missing-number', 1, 1], ['patterns', 1, 2]]),
    U(1, 'Unit 3: Multiplication and Division, Part 1', [['times-tables', 0, 1], ['division-facts', 0, 1], ['missing-number', 2, 2], ['word-problems', 1, 1]]),
    U(2, 'Unit 4: Geometry', [['geometry-words', 0, 0], ['shapes', 0, 0]], 'Combining and splitting triangles and quadrilaterals'),
    U(2, 'Unit 5: Fractions, Part 1', [['fraction-basics', 0, 1], ['mixed-numbers', 0, 0]]),
    U(2, 'Unit 6: Multiplication and Division, Part 2', [['times-tables', 2, 2], ['division-facts', 2, 2], ['word-problems', 1, 1]]),
    U(3, 'Unit 7: Place Value / Addition and Subtraction, Part 2', [['place-value', 3, 3], ['compare-numbers', 2, 3], ['rounding', 1, 2], ['addition', 4, 4], ['subtraction', 4, 4], ['patterns', 1, 2]]),
    U(3, 'Unit 8: Measurement, Perimeter, and Area', [['perimeter-area', 0, 1], ['geometry-words', 0, 0]], 'Estimating and measuring length, weight and liquid volume'),
    U(3, 'Unit 9: Multiplication and Division, Part 3', [['times-tables', 3, 3], ['division-facts', 3, 3], ['missing-number', 2, 2], ['input-output', 0, 1], ['word-problems', 1, 2]]),
    U(4, 'Unit 10: Fractions, Part 2', [['fraction-basics', 2, 2], ['compare-fractions', 0, 1], ['equivalent-fractions', 0, 0]]),
    U(4, 'Unit 11: Time and Money', [['time', 2, 4], ['money', 0, 2], ['coins', 2, 3]]),
    U(4, 'Unit 12: Multiplication and Division, Part 4', [['times-tables', 4, 4], ['division-facts', 4, 4], ['missing-number', 2, 2], ['word-problems', 1, 2]]),
  ],
  4: [
    U(1, 'Unit 1: Building Community Through the Data Cycle', [['bar-graphs', 2, 2], ['probability', 0, 1]], 'Making and reading line graphs'),
    U(1, 'Unit 2: Addition and Subtraction', [['place-value', 3, 4], ['compare-numbers', 2, 3], ['rounding', 1, 2], ['addition', 4, 5], ['subtraction', 4, 5], ['word-problems', 2, 2], ['input-output', 0, 1], ['patterns', 2, 3]]),
    U(1, 'Unit 3: Fractions, Part 1', [['compare-fractions', 0, 3], ['equivalent-fractions', 0, 1], ['mixed-numbers', 0, 1]]),
    U(2, 'Unit 4: Multiplication and Division, Part 1', [['times-tables', 4, 4], ['division-facts', 4, 4], ['factors-multiples', 0, 3], ['multiplication', 0, 2], ['long-division', 0, 2], ['input-output', 1, 1]]),
    U(2, 'Unit 5: Decimals', [['decimal-basics', 0, 3], ['compare-decimals', 0, 2], ['decimal-add-sub', 0, 3]]),
    U(3, 'Unit 6: Multiplication and Division, Part 2', [['multiplication', 3, 3], ['long-division', 1, 2], ['word-problems', 1, 2]]),
    U(3, 'Unit 7: Fractions, Part 2', [['fraction-add-sub', 0, 1], ['mixed-numbers', 2, 2], ['fraction-multiply', 2, 2], ['equivalent-fractions', 2, 2], ['factors-multiples', 3, 3], ['probability', 1, 1]]),
    U(4, 'Unit 8: Geometry', [['geometry-words', 1, 3], ['shapes', 1, 1]]),
    U(4, 'Unit 9: Measurement', [['unit-conversion', 0, 1]], 'Measuring to the nearest 1/8 inch'),
  ],
  5: [
    U(1, 'Unit 1: Building Community Through the Data Cycle', [['data-stats', 0, 3], ['average', 0, 0]], 'Line plots and stem-and-leaf plots'),
    U(1, 'Unit 2: Algebraic Reasoning and Characteristics of Numbers', [['order-of-operations', 0, 3], ['factors-multiples', 2, 2], ['input-output', 1, 3], ['equations', 0, 1], ['exponents', 0, 0]]),
    U(1, 'Unit 3: Computation with Whole Numbers', [['multiplication', 3, 4], ['long-division', 2, 4], ['word-problems', 2, 3], ['rounding', 2, 2]]),
    U(2, 'Unit 4: Decimal and Fraction Number Sense, Part 1', [['decimal-basics', 2, 3], ['equivalent-fractions', 2, 3], ['percent', 0, 0], ['ratio', 0, 0]]),
    U(2, 'Unit 5: Computation with Decimals', [['decimal-add-sub', 2, 3], ['decimal-multiply', 0, 3], ['decimal-divide', 0, 2], ['rounding', 4, 4]]),
    U(2, 'Unit 6: Measurement: Length, Mass, Liquid Volume in Metric Units', [['unit-conversion', 0, 4]]),
    U(3, 'Unit 7: Decimal, Fraction, and Percent Number Sense, Part 2', [['compare-fractions', 2, 3], ['compare-decimals', 2, 2], ['percent', 0, 0]]),
    U(3, 'Unit 8: Fraction Computation', [['factors-multiples', 4, 4], ['fraction-add-sub', 2, 4], ['fraction-multiply', 2, 2]]),
    U(3, 'Unit 9: Geometry and Measurement', [['angles', 0, 2], ['geometry-words', 4, 4], ['perimeter-area', 0, 4], ['volume', 0, 1]], 'Measuring and drawing angles with a protractor'),
    U(4, 'Unit 10: Data and Probability', [['probability', 1, 2], ['data-stats', 2, 4], ['average', 1, 2]]),
    U(4, 'Unit 11: Coordinate Graphing', [['coordinates', 0, 2]]),
  ],
  6: [
    U(1, 'Unit 1: Building Community Through the Data', [['data-stats', 3, 4], ['average', 2, 2]], 'Circle graphs and outliers'),
    U(1, 'Unit 2: Integers and Inequalities', [['factors-multiples', 2, 4], ['integers', 0, 0]], 'Graphing inequalities on a number line'),
    U(2, 'Unit 3: Rational Numbers and Exponents', [['compare-fractions', 3, 3], ['compare-decimals', 2, 2], ['percent', 0, 0], ['ratio', 0, 1]]),
    U(2, 'Unit 4: Coordinate Plane and Congruence', [['coordinates', 0, 3], ['geometry-words', 0, 0]], 'Congruent figures and lines of symmetry'),
    U(2, 'Unit 5: Integer Computation and Estimation', [['exponents', 0, 3], ['integers', 0, 2]], 'Multiplying and dividing integers, absolute value'),
    U(3, 'Unit 6: Fraction Computation and Estimation', [['fraction-multiply', 3, 4], ['fraction-divide', 0, 3], ['fraction-add-sub', 3, 4]]),
    U(3, 'Unit 7: One-Step Linear Equations', [['equations', 0, 1]]),
    U(3, 'Unit 8: Proportional Reasoning', [['ratio', 1, 3], ['percent', 1, 2]], 'Unit rates from graphs'),
    U(4, 'Unit 9: Measurement and Geometry', [['perimeter-area', 4, 4]], 'Circles: radius, diameter, circumference and area'),
    U(4, 'Unit 10: Statistical Understanding', [['data-stats', 4, 4], ['average', 2, 2]], 'Choosing and comparing graph types'),
  ],
};

// Grade span of each skill on the USA track, worked out from the units above.
export const US_GRADES = {};
for (const [g, units] of Object.entries(FCPS)) {
  for (const u of units) for (const [id] of u.skills) {
    const r = US_GRADES[id] || [+g, +g];
    US_GRADES[id] = [Math.min(r[0], +g), Math.max(r[1], +g)];
  }
}
