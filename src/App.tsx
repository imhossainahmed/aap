/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from "react";
import { Item } from "./constants";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Copy, Search, ArrowUpDown, ChevronUp, ChevronDown, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type SortConfig = {
  key: keyof Item | null;
  direction: "asc" | "desc";
};

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: "asc" });
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/data.json");
        if (!response.ok) throw new Error("Failed to fetch data");
        const data = await response.json();
        setItems(data);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load inventory data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSort = (key: keyof Item) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Filtering
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.item_name.toLowerCase().includes(query)
      );
    }

    // Sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];

        if (aValue < bValue) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [items, searchQuery, sortConfig]);

  const toggleSelectAll = () => {
    if (selectedItems.size === filteredAndSortedItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredAndSortedItems.map((item) => item.no)));
    }
  };

  const toggleSelectItem = (no: number) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(no)) {
      newSelected.delete(no);
    } else {
      newSelected.add(no);
    }
    setSelectedItems(newSelected);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success(`Copied ${label}: ${text}`);
    }).catch(() => {
      toast.error("Failed to copy to clipboard");
    });
  };

  const SortIcon = ({ column }: { column: keyof Item }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    return sortConfig.direction === "asc" ? (
      <ChevronUp className="ml-2 h-4 w-4 text-primary" />
    ) : (
      <ChevronDown className="ml-2 h-4 w-4 text-primary" />
    );
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 font-sans">
      <Toaster position="top-center" richColors />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        <Card className="border-none shadow-xl bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0 pb-6">
            <div className="space-y-1">
              <CardTitle className="text-3xl font-bold tracking-tight text-foreground">
                Inventory Management
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage and track your items with ease.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground mr-2">
                <span className="font-medium text-foreground">{items.length}</span>
                <span>total items</span>
              </div>
              <AnimatePresence>
                {selectedItems.size > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">
                      {selectedItems.size} items selected
                    </Badge>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by item name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-background/50 border-muted focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-muted overflow-hidden bg-background/30">
              {isLoading ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground animate-pulse">Loading inventory...</p>
                </div>
              ) : (
                <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={
                          filteredAndSortedItems.length > 0 &&
                          selectedItems.size === filteredAndSortedItems.length
                        }
                        onCheckedChange={toggleSelectAll}
                        aria-label="Select all"
                      />
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary transition-colors"
                      onClick={() => handleSort("no")}
                    >
                      <div className="flex items-center">
                        No. <SortIcon column="no" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary transition-colors"
                      onClick={() => handleSort("item_name")}
                    >
                      <div className="flex items-center">
                        Item Name <SortIcon column="item_name" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary transition-colors"
                      onClick={() => handleSort("code")}
                    >
                      <div className="flex items-center">
                        Code <SortIcon column="code" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary transition-colors text-right"
                      onClick={() => handleSort("retail_price")}
                    >
                      <div className="flex items-center justify-end">
                        Retail Price <SortIcon column="retail_price" />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary transition-colors text-right"
                      onClick={() => handleSort("wholesale_price")}
                    >
                      <div className="flex items-center justify-end">
                        Wholesale <SortIcon column="wholesale_price" />
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence mode="popLayout">
                    {filteredAndSortedItems.map((item) => (
                      <motion.tr
                        key={item.no}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`group transition-colors hover:bg-muted/30 ${
                          selectedItems.has(item.no) ? "bg-primary/5" : ""
                        }`}
                      >
                        <TableCell>
                          <Checkbox
                            checked={selectedItems.has(item.no)}
                            onCheckedChange={() => toggleSelectItem(item.no)}
                            aria-label={`Select item ${item.item_name}`}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {item.no}
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="flex items-center justify-between group/cell">
                            <span className="truncate max-w-50">{item.item_name}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover/cell:opacity-100 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(item.item_name, "Item Name");
                              }}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono font-normal">
                            {item.code}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2 group/price">
                            <span className="font-semibold text-primary">
                              ${item.retail_price.toFixed(2)}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover/price:opacity-100 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(item.retail_price, "Retail Price");
                              }}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          ${item.wholesale_price.toFixed(2)}
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
              )}
              {!isLoading && filteredAndSortedItems.length === 0 && (
                <div className="py-20 text-center">
                  <p className="text-muted-foreground">No items found matching your search.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
