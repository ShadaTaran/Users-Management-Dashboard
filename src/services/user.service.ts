import { User } from "@/types/user";

const API_URL = "https://jsonplaceholder.typicode.com/users";

export const getUsers = async (page: number, limit: number, query: string): Promise<User[]> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const url = `${API_URL}?_page=${page}&_limit=${limit}&q=${query}`;
    const res = await fetch(url);

    if (!res.ok) {
        throw new Error("Failed to fetch users");
    }

    const data = await res.json();

    return data.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: "User", // Placeholder role
        status: "Active", // Placeholder status
    }));
};

export const createUser = async (data: { name: string; email: string }): Promise<User> => {
  // Simulate delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const res = await fetch(API_URL, {
    method: "POST", // This one is POST
    body: JSON.stringify(data),
    headers: {
      "Content-type": "application/json; charset=UTF-8",
    },
  });

  if (!res.ok) throw new Error("Failed to create user");

  const newUser = await res.json();

  // The API returns an ID. We manually add the missing fields for our UI.
  return {
    ...newUser,
    role: "User",
    status: "Active",
  } as User;
};

export const deleteUser = async (id: number) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));  

    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
    });

    if (!res.ok) {
        throw new Error("Failed to delete user");
    }
    return true;
};

export const updateUser = async (id: number, data: Partial<User>): Promise<User> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: {
            "Content-type": "application/json; charset=UTF-8",
        },
    });

    if (!res.ok) throw new Error("Failed to update user");

    const updatedUser = await res.json();

    return { ...updatedUser, role: "User", status: "Active" } as User;
};