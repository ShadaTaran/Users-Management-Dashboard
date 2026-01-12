"use client";

import { useState, useEffect } from "react";
import { getUsers, deleteUser, createUser } from "@/services/user.service"; 
import { Trash2, Pencil } from "lucide-react";
import { User } from "@/types/user";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Button } from "../ui/button";
import CreateUserDialog from "../dialogs/CreateUserDialog";
import EditUserDialog from "../dialogs/EditUserDialog";


export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [page, setPage] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
    const [ userToEdit, setUserToEdit ] = useState<User | null>(null);
    const [ searchQuery, setSearchQuery ] = useState<string>("");
    const PAGE_SIZE = 5;

    const handleUserCreated = (newUser: User) => {
        // We add the new user to the BEGINNING of the array
        setUsers((prev) => [newUser, ...prev]);
    };

    const handleUserUpdated = (updatedUser: User) => {
        setUsers((prev) => 
            prev.map((user) => (user.id === updatedUser.id ? updatedUser : user))
    );
    };

    useEffect(() => {
        setIsLoading(true);
        setError(null);
        getUsers(page, PAGE_SIZE, searchQuery)
        .then((data) => {
            setUsers(data);
        }).catch((err) => {
            setError(err.message);
        }).finally(() => {
            setIsLoading(false);
        });
    }, [page, searchQuery]);

    const handleDelete = async (id: number) => {
        setUsers((prev) => prev.filter((user) => user.id !== id));
        try {
            await deleteUser(id);
        } catch (err) {
            alert("Failed to delete user");
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center p-1 mb-4">
                <h1 className="text-2xl font-bold">Users Management</h1>    
                {error && <div className="text-red-500">Error: {error}</div>}
            </div>

            <div className="flex justify-between items-center mb-4 gap-4">
                <div className="relative w-72">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search Users..."
                        className="pl-8"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>
                <Button className="border border-gray-300" onClick={() => setIsCreateOpen(true)}>+ Add User</Button>
            </div>


            <div className="border rounded-md">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>NAME</TableHead>
                    <TableHead>EMAIL</TableHead>
                    <TableHead>ROLE</TableHead>
                    <TableHead>STATUS</TableHead>
                    <TableHead className="text-right">EDIT</TableHead>
                    <TableHead className="text-right">DELETE</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                     {isLoading ? (
                        [...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                            <TableCell><Skeleton className="h-4 w-8 bg-slate-200" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-32 bg-slate-200" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-48 bg-slate-200" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-16 bg-slate-200" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-16 bg-slate-200" /></TableCell>
                            </TableRow>
                        ))
                        ) : (users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell>{user.id}</TableCell>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.role}</TableCell>
                            <TableCell>{user.status}</TableCell>
                            <TableCell className="text-right space-x-2">
                                <Button 
                                    variant="outline" 
                                    size="icon"
                                    onClick={() => setUserToEdit(user)}
                                >
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button 
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => handleDelete(user.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))
                    )}
                </TableBody>
                </Table>
            </div>

    <div className="flex justify-center mt-4">
        {!isLoading && !error && (
        <Pagination>
            <PaginationContent>
            <PaginationItem>
                <PaginationPrevious 
                href="#" 
                onClick={(e) => {
                    e.preventDefault();
                    if (page > 1) setPage(page - 1);
                }}
                // Visual trick: dim it if on page 1
                className={page === 1 ? "pointer-events-none opacity-50" : undefined}
                />
            </PaginationItem>
            
            <PaginationItem>
                <PaginationLink href="#" isActive onClick={(e) => e.preventDefault()}>
                {page}
                </PaginationLink>
            </PaginationItem>

            <PaginationItem>
                <PaginationNext 
                href="#" 
                onClick={(e) => {
                    e.preventDefault();
                    // Check if we have a full page (meaning there might be more)
                    if (users.length === PAGE_SIZE) setPage(page + 1);
                }}
                // Visual trick: dim if we (likely) reached the end
                className={users.length < PAGE_SIZE ? "pointer-events-none opacity-50" : undefined}
                />
            </PaginationItem>
            </PaginationContent>
        </Pagination>
          )}
    </div>

    <CreateUserDialog 
        open={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)}
        onUserCreated={handleUserCreated}
    />

    <EditUserDialog
        user={userToEdit}
        open={userToEdit !== null}
        onClose={() => setUserToEdit(null)}
        onUserUpdated={handleUserUpdated}
    />

    </div>
    );
}