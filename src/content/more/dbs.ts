import { careful, further, key, list, note, order, pick, raw, table, value, type More } from '../types.ts';

export default {
  4: further([
    note(
      'A view in action',
      raw('sql', 'CREATE VIEW sales_total AS\nSELECT s.id, s.day, SUM(l.qty * p.price) AS total\nFROM sales s\nJOIN lines l ON l.sale_id = s.id\nJOIN products p ON p.id = l.product_id\nGROUP BY s.id, s.day;\n\nSELECT day, SUM(total) FROM sales_total GROUP BY day;'),
      'The view stores the **question**, not the answer. Every time you read it, the query runs again on the current data. Everyone who needs a total now uses the same formula, so two reports cannot disagree.',
    ),
    pick('A price changes. What does a normal view show?', ['The new result, at the next read', 'The old result forever', 'An error', 'Nothing until recreated'], 'It is computed when asked.'),
    note(
      'Plain or materialized',
      table(['', 'View', 'Materialized view'], ['Stores', 'the query', 'the result'], ['Freshness', 'always current', 'as of the last refresh'], ['Speed', 'like the query', 'fast to read']),
      '`REFRESH MATERIALIZED VIEW` updates the stored copy (PostgreSQL). It suits heavy reports where numbers from last night are good enough.',
      careful('Show the time of the last refresh, or someone will trust stale numbers.'),
      key('A view can also hide columns: grant people the view, not the table.'),
    ),
    pick('A heavy yearly report may be a day old. What fits?', ['A materialized view', 'A trigger on every read', 'No index ever', 'A bigger screen'], 'Compute once, read many times.'),
  ]),

  5: further([
    note(
      'Ask for the plan',
      raw('sql', "CREATE INDEX idx_sales_day ON sales(day);\nEXPLAIN SELECT * FROM sales WHERE day = '2026-06-01';"),
      '`EXPLAIN` shows **how** the database will do it. “Seq Scan” reads every row; “Index Scan” jumps to the matching ones. Always measure before and after: an index that is never used only costs time on every write.',
      'On a tiny table the database may rightly ignore the index, because reading everything is cheaper.',
    ),
    pick('Which command shows whether an index is used?', ['EXPLAIN', 'DESCRIBE COLORS', 'SHOW LOVE', 'COMMIT'], 'It prints the plan.'),
    note(
      'Order matters in a composite index',
      'An index on (kind, price) is sorted by kind first, then by price inside each kind, like surnames then first names.',
      table(['Condition', 'Uses the index well?'], ['kind = …', 'yes'], ['kind = … AND price < …', 'yes'], ['price < … only', 'usually not']),
      list('index the columns in WHERE and JOIN that filter a lot', 'a function on the column, like lower(name), needs an index on that expression', "`LIKE '%abc'` cannot use a normal index"),
      key('An index speeds up reading and slows down writing.'),
    ),
    pick('Index on (kind, price). Which query benefits least?', ['WHERE price < 20', "WHERE kind = 'Food'", "WHERE kind = 'Food' AND price < 20", "WHERE kind = 'Drinks' ORDER BY price"], 'It skips the first column.'),
  ]),

  7: further([
    note(
      'ACID, with one transfer',
      raw('sql', 'BEGIN;\nUPDATE accounts SET balance = balance - 500 WHERE id = 1;\nUPDATE accounts SET balance = balance + 500 WHERE id = 2;\nCOMMIT;'),
      table(['Letter', 'Promise', 'Here'], ['Atomic', 'all or nothing', 'never only one side'], ['Consistent', 'rules stay true', 'no forbidden balance'], ['Isolated', 'others see no half', 'no reading in between'], ['Durable', 'kept after commit', 'survives power loss']),
    ),
    value('A has 800, B has 100. The power fails after the first UPDATE, before COMMIT. What does A have afterwards?', 800, 'The half-done transaction is undone.'),
    note(
      'Two buyers, one seat',
      list('both read: seats left = 1', 'both decide to sell', 'both write: the seat is sold twice'),
      'Fix it in one statement, so checking and changing cannot be separated:',
      raw('sql', 'UPDATE shows SET seats = seats - 1\nWHERE id = 7 AND seats > 0;'),
      'If the answer says 0 rows changed, it is sold out. Alternatively, lock the row with `SELECT … FOR UPDATE` inside the transaction.',
      careful('Keep transactions short. A transaction that waits for a person blocks others.'),
    ),
    pick('Why is “WHERE seats > 0” in the UPDATE useful?', ['Check and change happen together', 'It makes the query shorter', 'It creates an index', 'It deletes the show'], 'No one can slip in between.'),
  ]),

  9: further([
    note(
      'A trigger that keeps a history',
      raw('sql', "CREATE FUNCTION log_price() RETURNS trigger AS $$\nBEGIN\n  INSERT INTO price_log(product_id, old, new, at)\n  VALUES (OLD.id, OLD.price, NEW.price, now());\n  RETURN NEW;\nEND $$ LANGUAGE plpgsql;\n\nCREATE TRIGGER price_change\nAFTER UPDATE OF price ON products\nFOR EACH ROW EXECUTE FUNCTION log_price();"),
      '`OLD` is the row before, `NEW` after. No program can change a price without leaving a trace, even someone typing SQL by hand.',
    ),
    pick('What is in OLD during an update?', ['The row before the change', 'The newest row in the table', 'The user’s password', 'Nothing'], 'OLD before, NEW after.'),
    note(
      'What belongs in the database?',
      table(['Good in the database', 'Better in the application'], ['rules that must always hold', 'screens and messages'], ['audit history', 'sending email'], ['calculations over many rows', 'calls to other services']),
      list('a **function** returns a value and can be used in a query', 'a **procedure** is called and may manage transactions'),
      careful('Triggers are invisible from the application code. Document them, or someone will hunt for a ghost.'),
      key('A trigger runs inside the transaction: if it fails, the change fails.'),
    ),
    order('A price update fires the trigger. Bring it in order.', ['UPDATE is run', 'The row changes', 'The trigger writes the log', 'The transaction commits'], 'AFTER triggers run once the row changed, still inside the transaction.'),
  ]),
} satisfies More;
