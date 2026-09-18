const BASE_URL = 'https://collectionapi.metmuseum.org/public/collection/v1';

export const fetchArtifact = async (eraKeyword: string) => {
  try {
    const searchRes = await fetch(`${BASE_URL}/search?q=${encodeURIComponent(eraKeyword)}&hasImages=true`);
    const searchData = await searchRes.json();

    if (searchData.total > 0 && searchData.objectIDs && searchData.objectIDs.length > 0) {
      // Get the first result's details
      const objectID = searchData.objectIDs[0];
      const objectRes = await fetch(`${BASE_URL}/objects/${objectID}`);
      const objectData = await objectRes.json();

      if (objectData.primaryImageSmall) {
        return {
          objectID: objectData.objectID,
          title: objectData.title,
          primaryImageSmall: objectData.primaryImageSmall,
          objectDate: objectData.objectDate,
        };
      }
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch from Met Museum API:', error);
    return null;
  }
};
