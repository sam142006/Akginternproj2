const BASE_URL = "https://demohotelsapi.pythonanywhere.com/hotels/";

// Local storage keys
const LOCAL_CREATED_KEY = "hotel_haven_created";
const LOCAL_UPDATED_KEY = "hotel_haven_updated";
const LOCAL_DELETED_KEY = "hotel_haven_deleted";

// Helper getters/setters for mock CRUD
function getCreatedHotels() {
  return JSON.parse(localStorage.getItem(LOCAL_CREATED_KEY) || "[]");
}

function saveCreatedHotels(hotels) {
  localStorage.setItem(LOCAL_CREATED_KEY, JSON.stringify(hotels));
}

function getUpdatedHotels() {
  return JSON.parse(localStorage.getItem(LOCAL_UPDATED_KEY) || "[]");
}

function saveUpdatedHotels(hotels) {
  localStorage.setItem(LOCAL_UPDATED_KEY, JSON.stringify(hotels));
}

function getDeletedHotelIds() {
  return JSON.parse(localStorage.getItem(LOCAL_DELETED_KEY) || "[]");
}

function saveDeletedHotelIds(ids) {
  localStorage.setItem(LOCAL_DELETED_KEY, JSON.stringify(ids));
}

/**
 * Fetches all hotels from API and merges local mock changes (Created, Updated, Deleted).
 * Then applies filtering, search, sorting, and pagination locally to guarantee consistent results.
 */
export async function fetchHotels(filters = {}) {
  try {
    // 1. Fetch all hotels from the API first (to get the source dataset)
    // We fetch a larger limit to ensure we have the data, or fetch all (count is 499)
    const response = await fetch(`${BASE_URL}?limit=1000`);
    if (!response.ok) throw new Error("Failed to fetch hotels from server");
    
    const result = await response.json();
    let hotels = result.data || [];

    // 2. Apply Local Storage modifications (Mock CRUD overrides)
    const deletedIds = getDeletedHotelIds();
    const updatedHotels = getUpdatedHotels();
    const createdHotels = getCreatedHotels();

    // Remove deleted hotels
    hotels = hotels.filter(h => !deletedIds.includes(h.id));

    // Update modified hotels
    hotels = hotels.map(h => {
      const updated = updatedHotels.find(u => u.id === h.id);
      return updated ? { ...h, ...updated } : h;
    });

    // Add newly created hotels (at the beginning of the list)
    hotels = [...createdHotels, ...hotels];

    // 3. Apply Filters and Search locally (to keep client state perfectly synchronized)
    
    // Filter: Search keyword (name or location)
    if (filters.search) {
      const q = filters.search.toLowerCase();
      hotels = hotels.filter(h => 
        (h.name && h.name.toLowerCase().includes(q)) || 
        (h.location && h.location.toLowerCase().includes(q))
      );
    }

    // Filter: Location
    if (filters.location) {
      const loc = filters.location.toLowerCase();
      hotels = hotels.filter(h => h.location && h.location.toLowerCase() === loc);
    }

    // Filter: Price Range
    if (filters.min_price !== undefined && filters.min_price !== "") {
      hotels = hotels.filter(h => parseFloat(h.price) >= parseFloat(filters.min_price));
    }
    if (filters.max_price !== undefined && filters.max_price !== "") {
      hotels = hotels.filter(h => parseFloat(h.price) <= parseFloat(filters.max_price));
    }

    // Filter: Rating Range
    if (filters.min_rating !== undefined && filters.min_rating !== "") {
      hotels = hotels.filter(h => parseFloat(h.rating) >= parseFloat(filters.min_rating));
    }
    if (filters.max_rating !== undefined && filters.max_rating !== "") {
      hotels = hotels.filter(h => parseFloat(h.rating) <= parseFloat(filters.max_rating));
    }

    // 4. Sorting
    if (filters.order_by) {
      const field = filters.order_by;
      if (field === "price") {
        hotels.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
      } else if (field === "-price") {
        hotels.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
      } else if (field === "rating") {
        hotels.sort((a, b) => a.rating - b.rating);
      } else if (field === "-rating") {
        hotels.sort((a, b) => b.rating - a.rating);
      } else if (field === "name") {
        hotels.sort((a, b) => a.name.localeCompare(b.name));
      }
    }

    // 5. Pagination (Limit & Skip)
    const totalCount = hotels.length;
    const skip = parseInt(filters.skip || 0);
    const limit = parseInt(filters.limit || 12);
    const paginatedHotels = hotels.slice(skip, skip + limit);

    return {
      status: 200,
      count: totalCount,
      returned: paginatedHotels.length,
      data: paginatedHotels
    };
  } catch (error) {
    console.error("Error in fetchHotels service:", error);
    throw error;
  }
}

/**
 * Fetches a single hotel by ID.
 */
export async function fetchHotelDetails(id) {
  // Check created hotels first
  const created = getCreatedHotels().find(h => h.id === id);
  if (created) {
    return { status: 200, data: created };
  }

  // Check updated hotels
  const updated = getUpdatedHotels().find(h => h.id === id);

  try {
    const response = await fetch(`${BASE_URL}${id}/`);
    if (!response.ok) {
      // If deleted locally, return 404
      if (getDeletedHotelIds().includes(Number(id))) {
        throw new Error("Hotel not found");
      }
      throw new Error("Failed to fetch hotel details");
    }
    const result = await response.json();
    return {
      status: 200,
      data: updated ? { ...result.data, ...updated } : result.data
    };
  } catch (error) {
    console.error(`Error in fetchHotelDetails (${id}):`, error);
    throw error;
  }
}

/**
 * Creates a hotel. Performs mock fallback if POST is restricted.
 */
export async function createHotel(hotelData) {
  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hotelData)
    });
    
    if (response.status === 405 || !response.ok) {
      throw new Error("restricted");
    }
    
    const result = await response.json();
    return result;
  } catch (error) {
    // Graceful fallback to mock CRUD
    console.warn("Server write access restricted. Simulating hotel creation locally.");
    
    const newId = Date.now(); // Unique temporary ID
    const newHotel = {
      id: newId,
      ...hotelData,
      rating: parseFloat(hotelData.rating || 3.0),
      price: parseFloat(hotelData.price || 1000).toFixed(2),
      photos: hotelData.photos && hotelData.photos.length > 0 ? hotelData.photos : [
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80"
      ],
      thumbnail: hotelData.thumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80"
    };

    const created = getCreatedHotels();
    created.unshift(newHotel);
    saveCreatedHotels(created);

    return {
      status: 201,
      message: "Hotel created locally (Demo Mode)",
      data: newHotel
    };
  }
}

/**
 * Updates a hotel. Performs mock fallback if PUT is restricted.
 */
export async function updateHotel(id, hotelData) {
  try {
    const response = await fetch(`${BASE_URL}${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hotelData)
    });

    if (response.status === 405 || !response.ok) {
      throw new Error("restricted");
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.warn(`Server write access restricted. Simulating update for hotel ${id} locally.`);
    
    // Check if updating a locally created hotel
    const created = getCreatedHotels();
    const createdIdx = created.findIndex(h => h.id === id);

    if (createdIdx !== -1) {
      created[createdIdx] = { ...created[createdIdx], ...hotelData };
      saveCreatedHotels(created);
      return { status: 200, message: "Updated local hotel", data: created[createdIdx] };
    }

    // Otherwise, add/update in getUpdatedHotels()
    const updated = getUpdatedHotels();
    const existingIdx = updated.findIndex(h => h.id === id);

    const updatedHotelObj = {
      id,
      ...hotelData,
      rating: parseFloat(hotelData.rating),
      price: parseFloat(hotelData.price).toFixed(2)
    };

    if (existingIdx !== -1) {
      updated[existingIdx] = { ...updated[existingIdx], ...updatedHotelObj };
    } else {
      updated.push(updatedHotelObj);
    }
    saveUpdatedHotels(updated);

    return {
      status: 200,
      message: "Hotel updated locally (Demo Mode)",
      data: updatedHotelObj
    };
  }
}

/**
 * Deletes a hotel. Performs mock fallback if DELETE is restricted.
 */
export async function deleteHotel(id) {
  try {
    const response = await fetch(`${BASE_URL}${id}/`, {
      method: "DELETE"
    });

    if (response.status === 405 || !response.ok) {
      throw new Error("restricted");
    }

    return { status: 200, message: "Hotel deleted successfully from server" };
  } catch (error) {
    console.warn(`Server write access restricted. Simulating delete for hotel ${id} locally.`);

    // If it was a locally created hotel, remove it from createdHotels list
    const created = getCreatedHotels();
    const filteredCreated = created.filter(h => h.id !== id);
    if (filteredCreated.length !== created.length) {
      saveCreatedHotels(filteredCreated);
      return { status: 200, message: "Hotel deleted locally (Demo Mode)" };
    }

    // Otherwise, add to deleted IDs list
    const deletedIds = getDeletedHotelIds();
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      saveDeletedHotelIds(deletedIds);
    }

    // Remove from updated hotels if present
    const updated = getUpdatedHotels();
    saveUpdatedHotels(updated.filter(h => h.id !== id));

    return {
      status: 200,
      message: "Hotel deleted locally (Demo Mode)"
    };
  }
}

/**
 * Helper to reset local simulation state.
 */
export function resetMockState() {
  localStorage.removeItem(LOCAL_CREATED_KEY);
  localStorage.removeItem(LOCAL_UPDATED_KEY);
  localStorage.removeItem(LOCAL_DELETED_KEY);
}
