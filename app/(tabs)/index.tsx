import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

/*
Strategy:
1. Generate a square board based on user input.
2. Randomly place bombs in unique cells.
3. Count surrounding bombs for each safe cell.
4. Save board in state and redraw when regenerated.
*/

type Cell = {
  row: number;
  col: number;
  isBomb: boolean;
  count: number;
};

const createBoard = (size: number, bombCount: number): Cell[][] => {
  const totalCells = size * size;
  const bombIndexes = new Set<number>();

  while (bombIndexes.size < Math.min(bombCount, totalCells)) {
    bombIndexes.add(Math.floor(Math.random() * totalCells));
  }

  const board: Cell[][] = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => ({
      row,
      col,
      isBomb: bombIndexes.has(row * size + col),
      count: 0,
    }))
  );

  const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1], [1, 0], [1, 1],
  ];

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (board[row][col].isBomb) continue;

      let count = 0;

      directions.forEach(([dr, dc]) => {
        const newRow = row + dr;
        const newCol = col + dc;

        if (
          newRow >= 0 &&
          newRow < size &&
          newCol >= 0 &&
          newCol < size &&
          board[newRow][newCol].isBomb
        ) {
          count++;
        }
      });

      board[row][col].count = count;
    }
  }

  return board;
};

export default function App() {
  const [gridSize, setGridSize] = useState('8');
  const [bombs, setBombs] = useState('10');
  const [board, setBoard] = useState<Cell[][]>([]);

  const generateNewBoard = () => {
    const size = Math.max(2, Number(gridSize) || 8);
    const bombCount = Math.max(1, Number(bombs) || 10);

    setBoard(createBoard(size, bombCount));
  };

  useEffect(() => {
    generateNewBoard();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mini Minesweeper</Text>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={gridSize}
        onChangeText={setGridSize}
        placeholder="Grid size"
      />

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={bombs}
        onChangeText={setBombs}
        placeholder="Number of bombs"
      />

      <TouchableOpacity style={styles.button} onPress={generateNewBoard}>
        <Text style={styles.buttonText}>Regenerate Board</Text>
      </TouchableOpacity>

      <View style={styles.board}>
        {board.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((cell, cellIndex) => (
              <View key={cellIndex} style={styles.cell}>
                <Text style={styles.cellText}>
                  {cell.isBomb ? '💣' : String(cell.count)}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f2f2f2',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#999',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  board: {
    padding: 4,
    backgroundColor: '#ddd',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: 30,
    height: 30,
    borderWidth: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  cellText: {
    fontSize: 14,
  },
});