import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { format } from "date-fns";
import { uz } from "date-fns/locale";
import {
  Check,
  Pencil,
  Trash2,
  Plus,
  Clock
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "./components/ui/dialog";
import { Progress } from "./components/ui/progress";
import { Card, CardContent, CardHeader } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { cn } from "./lib/utils";

const API_URL = "https://69245b583ad095fb8473e105.mockapi.io/user/cards";

export default function TodoApp() {
  const queryClient = useQueryClient();

  const [newTodo, setNewTodo] = useState("");
  const [editingTodo, setEditingTodo] = useState<any>(null);

  const { data: todos = [], isLoading } = useQuery({
    queryKey: ["todos"],
    queryFn: async () => (await axios.get(API_URL)).data
  });

  const addMutation = useMutation({
    mutationFn: (title: string) =>
      axios.post(API_URL, {
        title,
        isCompleted: false,
        createdAt: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setNewTodo("");
    }
  });

  const updateMutation = useMutation({
    mutationFn: (todo: any) =>
      axios.put(`${API_URL}/${todo.id}`, {
        ...todo,
        updatedAt: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setEditingTodo(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      axios.delete(`${API_URL}/${id}`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["todos"] })
  });

  const completed = todos.filter((t: any) => t.isCompleted).length;
  const progress = todos.length ? (completed / todos.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-6">
      <Card className="w-full max-w-xl bg-white/10 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl text-white">

        <CardHeader className="p-8 border-b border-white/10">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Daily Focus
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {format(new Date(), "EEEE, d MMMM", { locale: uz })}
          </p>

          <div className="mt-6 bg-white/5 p-4 rounded-2xl">
            <div className="flex justify-between text-sm text-slate-300 mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2 bg-white/10" />
          </div>
        </CardHeader>

        <div className="p-6">
          <div className="relative">
            <Input
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="Yangi vazifa yozing..."
              onKeyDown={(e) =>
                e.key === "Enter" &&
                newTodo.length >= 3 &&
                addMutation.mutate(newTodo)
              }
              className="h-14 bg-white/5 text-white placeholder:text-slate-400 border border-white/10 rounded-2xl pr-16 focus:ring-2 focus:ring-indigo-500"
            />
            <Button
              onClick={() => addMutation.mutate(newTodo)}
              disabled={newTodo.length < 3}
              className="absolute top-2 right-2 h-10 w-10 rounded-xl bg-indigo-600 hover:bg-indigo-500"
            >
              <Plus size={20} />
            </Button>
          </div>
        </div>

        {/* LIST */}
        <CardContent className="px-6 pb-6 space-y-3">
          {isLoading && (
            <p className="text-center text-slate-400 py-6">
              Yuklanmoqda...
            </p>
          )}

          {!isLoading && todos.length === 0 && (
            <p className="text-center text-slate-400 py-6">
              Hozircha vazifalar yo‘q
            </p>
          )}

          {todos.map((todo: any) => (
            <div
              key={todo.id}
              className={cn(
                "flex justify-between items-center p-4 rounded-2xl transition",
                todo.isCompleted
                  ? "bg-white/5 opacity-60"
                  : "bg-white/10 hover:bg-white/15"
              )}
            >
              <div className="flex items-center gap-4">
                <button
                  onClick={() =>
                    updateMutation.mutate({
                      ...todo,
                      isCompleted: !todo.isCompleted
                    })
                  }
                  className={cn(
                    "w-6 h-6 rounded-lg border flex items-center justify-center",
                    todo.isCompleted
                      ? "bg-green-500 border-green-500"
                      : "border-white/30"
                  )}
                >
                  {todo.isCompleted && <Check size={14} />}
                </button>

                <div>
                  <p
                    className={cn(
                      "font-semibold",
                      todo.isCompleted && "line-through text-slate-400"
                    )}
                  >
                    {todo.title}
                  </p>
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={12} />
                    {todo.createdAt
                      ? format(new Date(todo.createdAt), "HH:mm")
                      : "--:--"}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:bg-indigo-500/20"
                  onClick={() => setEditingTodo(todo)}
                >
                  <Pencil size={16} />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:bg-red-500/20"
                  onClick={() => deleteMutation.mutate(todo.id)}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={!!editingTodo} onOpenChange={() => setEditingTodo(null)}>
        <DialogContent className="bg-slate-900 text-white border border-white/10 rounded-3xl">
          <DialogHeader>
            <DialogTitle>Tahrirlash</DialogTitle>
          </DialogHeader>

          <Input
            value={editingTodo?.title || ""}
            onChange={(e) =>
              setEditingTodo({ ...editingTodo, title: e.target.value })
            }
            className="bg-white/5 border border-white/10 rounded-xl"
          />

          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setEditingTodo(null)}>
              Bekor
            </Button>
            <Button
              onClick={() => updateMutation.mutate(editingTodo)}
              disabled={!editingTodo?.title || editingTodo.title.length < 3}
              className="bg-indigo-600 hover:bg-indigo-500"
            >
              Saqlash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
