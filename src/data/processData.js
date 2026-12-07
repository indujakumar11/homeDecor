import {
  Box,
  Building2,
  ClipboardCheck,
  Cog,
  Gem,
  Handshake,
  HardHat,
  House,
  Layers,
  LayoutDashboard,
  MessagesSquare,
  PaintRoller,
} from 'lucide-react';

// The two processes shown on the Process page (/process?type=interior|mural).
// Content follows the client's Process page designs. Titles are lists of
// lines; each line is a list of segments, `accent` ones shown in gold italic.
// Images are cropped from those designs by scripts/generate-process-images.mjs.

export const PROCESS_TYPES = ['interior', 'mural'];

export const PROCESSES = {
  interior: {
    tabLabel: 'Interior Design',
    eyebrow: 'Interior',
    title: [[{ t: 'Interior' }], [{ t: 'Design ' }, { t: 'Process', accent: true }]],
    lead: 'A collaborative, end-to-end interior execution process managed by our team — from understanding your vision to delivering a refined, ready-to-use space.',
    features: [
      { icon: House, label: ['Residential', 'Interiors'] },
      { icon: Building2, label: ['Commercial', 'Interiors'] },
    ],
    hero: {
      srcSet: [1280, 1920, 2560, 3840].map((w) => `assets/process/interior-hero-${w}.webp ${w}w`).join(', '),
      src: 'assets/process/interior-hero-1920.webp',
    },
    journey: {
      eyebrow: 'Our Process',
      title: [{ t: 'Our ' }, { t: 'Interior Design', accent: true }, { t: ' Journey' }],
      subtitle: 'A well-structured process that keeps you involved, informed and confident at every stage.',
    },
    steps: [
      { title: 'Concept & Briefing', text: 'We understand your requirements, space, style and budget.', icon: MessagesSquare },
      { title: '2D Planning', text: 'We develop space plans, layouts and working drawings for functional and efficient design.', icon: LayoutDashboard },
      { title: '3D Design & Visualisation', text: 'We create realistic 3D views so you can experience the design, materials and lighting before execution.', icon: Box },
      { title: 'Material Selection', text: 'We guide you in choosing the right laminates, veneers, tiles, marble, vinyl, paints and finishes.', icon: Layers },
      { title: 'Execution Planning', text: 'We finalize technical details, material schedules, BOQs and project timelines for seamless execution.', icon: ClipboardCheck },
      { title: 'Fabrication & Installation', text: 'Our team coordinates in-house fabrication and on-site installation with quality checks at every stage.', icon: HardHat },
      { title: 'Finishing & Art Enhancement', text: 'We complete painting, textured finishes and decorative art elements to bring character and depth to the space.', icon: PaintRoller },
      { title: 'Final Inspection & Handover', text: 'We inspect the completed work, address final details and hand over a ready-to-use space that meets our quality standards.', icon: Handshake },
    ],
    panels: [
      {
        title: [{ t: 'Premium', accent: true }, { t: 'Materials', accent: true }, { t: '& Finishes', accent: true }],
        image: 'assets/process/interior-materials.webp',
        points: [
          'High-quality, trusted brands',
          'Wide range of laminates, veneers & panels',
          'Tile, marble & stone options',
          'Durable vinyl & specialist flooring',
          'PU, textured & artistic paint finishes',
        ],
      },
      {
        title: [{ t: 'Our Team', accent: true }, { t: 'Expertise' }],
        image: 'assets/process/interior-team.webp',
        points: [
          'Experienced design & project team',
          'Skilled in-house fabrication support',
          'Specialized craftsmen for wood, metal, FRP & art works',
          'Site coordination & quality supervision',
          'Attention to detailing and perfect finishing',
        ],
      },
      {
        title: [{ t: 'Quality &' }, { t: 'Durability Assurance' }],
        image: 'assets/process/interior-quality.webp',
        points: [
          'Material-driven, long-lasting solutions',
          'Robust and site-appropriate execution',
          'Weather, wear and daily-use durability',
          'Quality checks at multiple stages',
          'Reliable handover with your complete satisfaction',
        ],
      },
    ],
  },

  mural: {
    tabLabel: 'Mural & Sculpture',
    eyebrow: 'Murals & Sculptures',
    title: [[{ t: 'Custom Mural or' }], [{ t: 'Sculpture' }], [{ t: 'Creation Process', accent: true }]],
    lead: 'A comprehensive, end-to-end process that transforms your ideas into timeless murals and sculptures — from concept to final installation.',
    features: [
      { icon: Gem, label: ['Artistic', 'Craftsmanship'] },
      { icon: Layers, label: ['FRP', 'Technology'] },
      { icon: Cog, label: ['Durable &', 'Long-Lasting'] },
    ],
    hero: {
      srcSet: [1280, 1920, 2560].map((w) => `assets/process/mural-hero-${w}.webp ${w}w`).join(', '),
      src: 'assets/process/mural-hero-1920.webp',
    },
    journey: {
      eyebrow: 'Our Process',
      title: [{ t: 'The ' }, { t: 'Mural & Sculpture', accent: true }, { t: ' Journey' }],
    },
    steps: [
      { title: 'Concept & Client Briefing', text: 'Site visit, space study, vision, material options and execution approach.' },
      { title: '3D Design & Proposal', text: 'Detailed 3D concept, proportions, dimensions and material specifications.' },
      { title: 'Sculpting & Master Craft', text: 'Building the form in clay, shaping, detailing and refining to the final look.' },
      { title: 'Validation & Finalisation', text: 'Progress images/videos and studio review for corrections and approval.' },
      { title: 'Moulding & FRP Fabrication', text: 'Creating silicone/FRP/POP moulds and casting in fiberglass using resin and fiberglass mat.' },
      { title: 'Finishing & Detailing', text: 'Curing, inspection, filling and smoothing with emery sheets for a flawless finish.' },
      { title: 'Painting & Protective Coating', text: 'High-quality PU primer, chosen colour palette (matte/gloss) and a durable protective sealant coat.' },
      { title: 'On-Site Installation', text: 'Secure installation using screws and anchors, with all fixings concealed using resin for a seamless finish.' },
    ].map((step, i) => ({ ...step, image: `assets/process/mural-step-0${i + 1}.webp` })),
  },
};
