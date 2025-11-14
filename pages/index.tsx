import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";

export default function Home() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState<string>("");
  const [cookTime, setCookTime] = useState<number | null>(null);
  const [recipes, setRecipes] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const handleAddIngredient = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients([...ingredients, trimmed]);
    }
    setInputValue("");
  };

  const handleRemoveIngredient = (index: number) => {
    const newIngredients = [...ingredients];
    newIngredients.splice(index, 1);
    setIngredients(newIngredients);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddIngredient(inputValue);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (ingredients.length === 0 || cookTime === null) return;

    setLoading(true);
    const res = await fetch("/api/generate", {
      method: "POST",
      body: JSON.stringify({ ingredients, cookTime }),
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {
      setLoading(false);
      return;
    }

    const data = await res.json();
    setRecipes(data.recipes);
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-50 via-pink-50 to-yellow-50 flex flex-col items-center px-6 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mb-16">
        <h1 className="text-6xl font-extrabold text-indigo-900 mb-4 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">
          RecipeAI
        </h1>
        <p className="text-lg text-gray-700">
          Effortlessly generate recipes tailored to your ingredients and cook time.
        </p>
      </div>

      {/* Form */}
      <Card className="w-full max-w-3xl mb-16 bg-white/90 backdrop-blur-lg shadow-2xl rounded-3xl p-8 border border-white/30">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-indigo-700">
            Recipe Generator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6" aria-busy={loading}>
            {/* Input for ingredients */}
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Type an ingredient"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 rounded-lg shadow-md border-gray-300 focus:ring-2 focus:ring-pink-300 focus:border-pink-300 transition"
                />
                <Button
                  type="button"
                  onClick={() => handleAddIngredient(inputValue)}
                  disabled={!inputValue.trim()}
                  className="bg-pink-500 text-white hover:bg-pink-600 transition rounded-lg px-4"
                >
                  Add
                </Button>
              </div>

              {/* Tags container */}
              <div className="flex flex-wrap gap-2 mt-2">
                {ingredients.map((ing, index) => (
                  <div
                    key={index}
                    className="flex items-center bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full shadow-sm text-sm"
                  >
                    <span>{ing}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveIngredient(index)}
                      className="ml-2 p-1 rounded-full hover:bg-red-200 transition"
                    >
                      <X className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Cook time */}
            <div className="flex items-center gap-4">
              <Label htmlFor="cookTime" className="text-gray-700 font-medium">
                Cook Time (minutes)
              </Label>
              <Input
                type="number"
                id="cookTime"
                value={cookTime || ""}
                onChange={(e) => setCookTime(Number(e.target.value))}
                className="w-28 rounded-lg shadow-md border-gray-300 focus:ring-2 focus:ring-pink-300 focus:border-pink-300 transition"
                min={1}
              />
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={ingredients.length === 0 || !cookTime || loading}
              className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 text-white py-3 rounded-2xl font-semibold shadow-xl hover:scale-105 hover:shadow-2xl transition-transform"
            >
              {loading ? "Generating..." : "Generate Recipes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Recipes */}
      {recipes.length > 0 && (
        <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {recipes.map((recipe, index) => (
            <Card
              key={index}
              className="bg-gradient-to-br from-white/80 via-pink-50/80 to-purple-50/80 shadow-2xl rounded-3xl p-6 transform transition duration-300 hover:scale-105 hover:shadow-3xl border border-white/30 backdrop-blur-md"
            >
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-purple-700">
                  Recipe {index + 1}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-line">{recipe}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
