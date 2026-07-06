const BASE_URL = "https://demohotelsapi.pythonanywhere.com/hotels/";

const LOCAL_CREATED_KEY = "hotel_haven_created";
const LOCAL_UPDATED_KEY = "hotel_haven_updated";
const LOCAL_DELETED_KEY = "hotel_haven_deleted";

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

export async function fetchHotels(filters = {}) {
  try {
    const response = await fetch(`${BASE_URL}?limit=1000`);
    if (!response.ok) throw new Error("Failed to fetch hotels from server");
    
    const result = await response.json();
    let hotels = result.data || [];

    const deletedIds = getDeletedHotelIds();
    const updatedHotels = getUpdatedHotels();
    const createdHotels = getCreatedHotels();

    hotels = hotels.filter(h => !deletedIds.includes(h.id));

    hotels = hotels.map(h => {
      const updated = updatedHotels.find(u => u.id === h.id);
      return updated ? { ...h, ...updated } : h;
    });

    hotels = [...createdHotels, ...hotels];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      hotels = hotels.filter(h => 
        (h.name && h.name.toLowerCase().includes(q)) || 
        (h.location && h.location.toLowerCase().includes(q))
      );
    }

    if (filters.location) {
      const loc = filters.location.toLowerCase();
      hotels = hotels.filter(h => h.location && h.location.toLowerCase() === loc);
    }

    if (filters.min_price !== undefined && filters.min_price !== "") {
      hotels = hotels.filter(h => parseFloat(h.price) >= parseFloat(filters.min_price));
    }
    if (filters.max_price !== undefined && filters.max_price !== "") {
      hotels = hotels.filter(h => parseFloat(h.price) <= parseFloat(filters.max_price));
    }

    if (filters.min_rating !== undefined && filters.min_rating !== "") {
      hotels = hotels.filter(h => parseFloat(h.rating) >= parseFloat(filters.min_rating));
    }
    if (filters.max_rating !== undefined && filters.max_rating !== "") {
      hotels = hotels.filter(h => parseFloat(h.rating) <= parseFloat(filters.max_rating));
    }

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

export async function fetchHotelDetails(id) {
  const created = getCreatedHotels().find(h => h.id === id);
  if (created) {
    return { status: 200, data: created };
  }

  const updated = getUpdatedHotels().find(h => h.id === id);

  try {
    const response = await fetch(`${BASE_URL}${id}/`);
    if (!response.ok) {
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
    console.warn("Server write access restricted. Simulating hotel creation locally.");
    
    const newId = Date.now();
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
    
    const created = getCreatedHotels();
    const createdIdx = created.findIndex(h => h.id === id);

    if (createdIdx !== -1) {
      created[createdIdx] = { ...created[createdIdx], ...hotelData };
      saveCreatedHotels(created);
      return { status: 200, message: "Updated local hotel", data: created[createdIdx] };
    }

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

    const created = getCreatedHotels();
    const filteredCreated = created.filter(h => h.id !== id);
    if (filteredCreated.length !== created.length) {
      saveCreatedHotels(filteredCreated);
      return { status: 200, message: "Hotel deleted locally (Demo Mode)" };
    }

    const deletedIds = getDeletedHotelIds();
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      saveDeletedHotelIds(deletedIds);
    }

    const updated = getUpdatedHotels();
    saveUpdatedHotels(updated.filter(h => h.id !== id));

    return {
      status: 200,
      message: "Hotel deleted locally (Demo Mode)"
    };
  }
}

export function resetMockState() {
  localStorage.removeItem(LOCAL_CREATED_KEY);
  localStorage.removeItem(LOCAL_UPDATED_KEY);
  localStorage.removeItem(LOCAL_DELETED_KEY);
}
