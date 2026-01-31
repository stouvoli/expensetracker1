import { useState, useEffect } from "react";
import {
  Authenticator,
  Button,
  Text,
  TextField,
  Heading,
  Flex,
  View,
  Grid,
  Divider,
} from "@aws-amplify/ui-react";
import { Amplify } from "aws-amplify";
import "@aws-amplify/ui-react/styles.css";
import { generateClient } from "aws-amplify/data";
import outputs from "../amplify_outputs.json";
// 1. Import du type Schema pour le client
import type { Schema } from "../amplify/data/resource";

Amplify.configure(outputs);

// 2. Passage du type Schema au client pour qu'il reconnaisse "Expense"
const client = generateClient<Schema>({
  authMode: "userPool",
});

export default function App() {
  // 3. Typage explicite du state pour éviter le type "never[]"
  const [expenses, setExpenses] = useState<Schema["Expense"]["type"][]>([]);

  useEffect(() => {
    const sub = client.models.Expense.observeQuery().subscribe({
      next: (data) => setExpenses([...data.items]),
    });
    return () => sub.unsubscribe();
  }, []);

  // 4. Typage de l'événement du formulaire
  async function createExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    await client.models.Expense.create({
      name: form.get("name") as string,
      // Conversion en nombre car le formulaire renvoie une string
      amount: parseFloat(form.get("amount") as string),
    });

    event.currentTarget.reset();
  }

  // 5. Utilisation du type généré pour l'argument de suppression
  async function deleteExpense({ id }: { id: string }) {
    await client.models.Expense.delete({ id });
  }

  return (
    <Authenticator>
      {({ signOut }) => (
        <Flex
          className="App"
          justifyContent="center"
          alignItems="center"
          direction="column"
          width="70%"
          margin="0 auto"
        >
          <Heading level={1}>Expense Tracker</Heading>
          <View as="form" margin="3rem 0" onSubmit={createExpense}>
            <Flex
              direction="column"
              justifyContent="center"
              gap="2rem"
              padding="2rem"
            >
              <TextField
                name="name"
                placeholder="Expense Name"
                label="Expense Name"
                labelHidden
                variation="quiet"
                required
              />
              <TextField
                name="amount"
                placeholder="Expense Amount"
                label="Expense Amount"
                type="number" // "number" est plus standard pour le HTML
                labelHidden
                variation="quiet"
                required
              />

              <Button type="submit" variation="primary">
                Create Expense
              </Button>
            </Flex>
          </View>
          <Divider />
          <Heading level={2}>Expenses</Heading>
          <Grid
            margin="3rem 0"
            autoFlow="row" // "row" fonctionne mieux ici pour une liste
            justifyContent="center"
            gap="2rem"
            alignContent="center"
          >
            {expenses.map((expense) => (
              <Flex
                key={expense.id}
                direction="column"
                justifyContent="center"
                alignItems="center"
                gap="1rem"
                border="1px solid #ccc"
                padding="2rem"
                borderRadius="5px"
                className="box"
              >
                <View>
                  {/* FIX: level={3} (nombre) et non "3" (string) */}
                  <Heading level={3}>{expense.name}</Heading>
                </View>
                <Text fontStyle="italic">${expense.amount}</Text>

                <Button
                  variation="destructive"
                  onClick={() => deleteExpense(expense)}
                >
                  Delete note
                </Button>
              </Flex>
            ))}
          </Grid>
          <Button onClick={signOut}>Sign Out</Button>
        </Flex>
      )}
    </Authenticator>
  );
}