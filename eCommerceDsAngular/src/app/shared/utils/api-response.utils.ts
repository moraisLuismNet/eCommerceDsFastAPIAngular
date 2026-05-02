export class ApiResponseUtils {
  /**
   * Extracts the data array from an API response, handling various wrapper formats.
   * Supports $values, data property, or direct array.
   */
  static extractData<T>(response: any): T[] {
    if (!response) return [];

    // Case 1: Response itself is an array
    if (Array.isArray(response)) {
      return response;
    }

    // Case 2: Response has $values directly
    if (response.$values && Array.isArray(response.$values)) {
      return response.$values;
    }

    // Case 3: Response has 'data' property
    const data = response.data !== undefined ? response.data : response;

    // Case 4: Data is an array
    if (Array.isArray(data)) {
      return data;
    }

    // Case 5: Data has $values property
    if (data && data.$values && Array.isArray(data.$values)) {
      return data.$values;
    }

    // Fallback: If we got here, we might have a single object but were expecting a list
    // or the structure is unexpected.
    return [];
  }

  /**
   * Extracts a single item from an API response.
   */
  static extractItem<T>(response: any): T {
    if (response === null || response === undefined) return {} as T;

    // Case 1: Response has 'data' property
    const data = response.data !== undefined ? response.data : response;

    // Case 2: Data has $values property (sometimes used for single objects in graphs)
    if (data && data.$values) {
      if (Array.isArray(data.$values)) {
        return data.$values.length > 0 ? data.$values[0] : ({} as T);
      }
      return data.$values;
    }

    // Case 3: Data is an array with one item
    if (Array.isArray(data)) {
      return data.length > 0 ? data[0] : ({} as T);
    }

    return data as T;
  }
}
