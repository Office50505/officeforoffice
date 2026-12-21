import basementPlan from './assets/era/plan-12.webp';
import groundPlan from './assets/era/plan-11.webp';
import penthousePlan from './assets/era/plan-111.webp';

const makeResidence=(id,type,beds,interior,terrace,garden=0)=>({
  id,type,beds,interior,terrace,garden,
  total:interior+terrace+garden,
  completion:'4Q 2026',
  plan:type==='basement'?basementPlan:type==='ground'?groundPlan:penthousePlan,
  label:type==='basement'?'Ground floor + basement':type==='ground'?'Ground floor':'Penthouse duplex',
  info:type==='basement'
    ?'A private lower level, direct garden access and generous indoor-outdoor living designed for year-round use.'
    :type==='ground'
      ?'A single-level residence with a generous terrace and a direct connection to the landscaped communal gardens.'
      :'A two-level residence crowned by a private rooftop solarium and wide Mediterranean views.',
  benefits:type==='basement'
    ?'Private garden · Dedicated basement · Two parking spaces · Storage room · Gated community amenities.'
    :type==='ground'
      ?'Garden access · Generous terrace · Two parking spaces · Storage room · Gated community amenities.'
      :'Private solarium · Panoramic views · Two parking spaces · Storage room · Gated community amenities.'
});

export const residences=[
  makeResidence('011','basement',3,132,29,33),makeResidence('012','basement',3,132,29,33),
  makeResidence('031','basement',3,134,44,34),makeResidence('032','basement',3,134,44,35),
  makeResidence('033','basement',3,134,44,36),makeResidence('034','basement',3,134,45,37),
  makeResidence('111','ground',2,75,29),makeResidence('112','ground',2,75,29),
  makeResidence('113','ground',2,75,29),makeResidence('114','penthouse',3,89,151),
  makeResidence('121','ground',2,75,29),makeResidence('122','ground',2,75,29),
  makeResidence('123','ground',2,75,29),makeResidence('124','ground',2,75,29),
  makeResidence('131','penthouse',2,60,64),makeResidence('132','penthouse',2,60,64),
  makeResidence('133','penthouse',2,60,64),makeResidence('134','penthouse',2,67,71),
  makeResidence('211','penthouse',2,60,61),makeResidence('212','penthouse',2,60,61),
  makeResidence('213','penthouse',2,60,62),makeResidence('221','penthouse',2,60,61),
  makeResidence('222','penthouse',2,60,61),makeResidence('223','penthouse',2,60,61),
  makeResidence('224','penthouse',2,60,62)
];
