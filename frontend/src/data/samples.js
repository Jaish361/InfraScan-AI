/**
 * Genuine concrete surface samples from the project test dataset.
 * Sourced directly from data/processed/classification_subset/.
 */
export const GENUINE_SAMPLES = [
  {
    id: 'sample-cracked-1',
    name: 'IMG_12793.jpg',
    label: 'Cracked Concrete',
    category: 'Structural Crack',
    url: '/samples/sample_cracked.jpg',
    expected: 'Positive'
  },
  {
    id: 'sample-uncracked-1',
    name: 'IMG_19852.jpg',
    label: 'Intact Concrete',
    category: 'Sound Surface',
    url: '/samples/sample_uncracked.jpg',
    expected: 'Negative'
  }
];
