export interface HistoricalFlagOption {
  id: string;
  name: string;
  shortName: string;
  era: string;
  source: any;
}

export const HISTORICAL_FLAGS: HistoricalFlagOption[] = [
  {
    id: 'none',
    name: 'Pure Minimal',
    shortName: 'None',
    era: 'Default',
    source: null,
  },
  {
    id: 'roman',
    name: 'Roman Empire (SPQR)',
    shortName: 'Roman',
    era: '27 BC – 476 AD',
    source: require('../../assets/images/flags/roman.jpg'),
  },
  {
    id: 'ottoman',
    name: 'Ottoman Empire',
    shortName: 'Ottoman',
    era: '1299 – 1922 AD',
    source: require('../../assets/images/flags/ottoman.png'),
  },
  {
    id: 'maurya',
    name: 'Mauryan Empire',
    shortName: 'Maurya',
    era: '322 – 185 BC',
    source: require('../../assets/images/flags/maurya.png'),
  },
  {
    id: 'egypt',
    name: 'Ancient Egypt',
    shortName: 'Egypt',
    era: '3100 – 30 BC',
    source: require('../../assets/images/flags/egypt.png'),
  },
  {
    id: 'british',
    name: 'British Empire',
    shortName: 'British',
    era: '1600 – 1997 AD',
    source: require('../../assets/images/flags/British.jpg'),
  },
  {
    id: 'spain',
    name: 'Spanish Empire',
    shortName: 'Spanish',
    era: '1492 – 1976 AD',
    source: require('../../assets/images/flags/spain.png'),
  },
  {
    id: 'french',
    name: 'French Empire',
    shortName: 'French',
    era: '1804 – 1870 AD',
    source: require('../../assets/images/flags/french.png'),
  },
];
