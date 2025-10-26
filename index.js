const express = require("express");
const app = express();
const path = require("path");
const fs = require("fs");
const { log } = require("console");

// ✅ Setup view engine and middleware
app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ✅ Route: Homepage – shows all tasks
app.get("/", function (req, res) {
  fs.readdir(`./files`, function (err, files) {
    // ⚠️ Missing error handling:
    if (err) return res.send("Error reading files: " + err.message);
    res.render("index", { files: files });
  });
});

// ✅ Route: Edit page – render edit form
app.get("/edit/:filename", function (req, res) {
  res.render("edit", { filename: req.params.filename });
});

// ✅ Route: Rename task (update task name)
app.post("/edit", function (req, res) {
  fs.rename(
    `./files/${req.body.previous}`,
    `./files/${req.body.new}`,
    function (err) {
      if (err) return res.send("Error renaming file: " + err.message);
      res.redirect("/");
    }
  );
});

// ✅ Route: Read task (show file content)
app.get("/file/:filename", function (req, res) {
  fs.readFile(
    `./files/${req.params.filename}`,
    "utf-8",
    function (err, filedata) {
      if (err) return res.send("Error reading file: " + err.message);
      res.render("show", { filename: req.params.filename, filedata: filedata });
    }
  );
});

// ✅ Route: Create task
app.post("/create", function (req, res) {
  // ⚠️ You’re removing spaces entirely — better to replace with underscores
  const safeTitle = req.body.title.trim().split(" ").join("_");
  fs.writeFile(`./files/${safeTitle}.txt`, req.body.details, function (err) {
    if (err) return res.send("Error creating task: " + err.message);
    res.redirect("/");
  });
});

// ✅ Optional Route: Delete task (add feature)
app.get("/delete/:filename", function (req, res) {
  fs.unlink(`./files/${req.params.filename}`, function (err) {
    if (err) return res.send("Error deleting file: " + err.message);
    res.redirect("/");
  });
});

app.listen(3000, function () {
  console.log("✅ Task Manager running at http://localhost:3000");
});
