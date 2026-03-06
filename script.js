const loadingEl = document.getElementById("loading-spinner");
const treesContainer = document.getElementById("trees-container");
const categoriesContainer = document.getElementById("categoriesContainer");
const allTreesBtn = document.getElementById("allTreesbtn");
const treeDetailsModal = document.getElementById("tree-details-modal");
const modalImage = document.getElementById("modalImage");
const modalCategory = document.getElementById("modalCategory");
const modalDescription = document.getElementById("modalDescription");
const modalPrice = document.getElementById("modalPrice");
const modalTitle = document.getElementById("modalTitle");
const cartContainer = document.getElementById("cartContainer");
const totalPrice = document.getElementById("totalPrice");
const emptyCartMessage = document.getElementById("emptyCartMessage");
let cart = [];

const loadingSpinner = (status) => {
  if (status) {
    loadingEl.classList.remove("hidden");
  } else {
    loadingEl.classList.add("hidden");
  }
};

const loadTrees = async () => {
  loadingSpinner(true);
  try {
    const res = await fetch("https://openapi.programming-hero.com/api/plants");
    const data = await res.json();
    // console.log(data)
    const plants = data.plants;
    displayTrees(plants);
    loadingSpinner(false);
  } catch (error) {
    console.log(error);
  }
};

const showTreeDetails = async (treeId) => {
  try {
    const res = await fetch(
      `https://openapi.programming-hero.com/api/plant/${treeId}`,
    );
    console.log(res);
    const data = await res.json();
    const treeDetails = data.plants;
    // console.log(treeDetails);
    modalTitle.textContent = treeDetails.name;
    modalImage.src = treeDetails.image;
    modalCategory.textContent = treeDetails.category;
    modalDescription.textContent = treeDetails.description;
    modalPrice.textContent = treeDetails.price;
    treeDetailsModal.showModal();
  } catch (error) {
    console.log(error);
  }
};

const displayTrees = (plants) => {
  treesContainer.innerHTML = "";
  plants.forEach((plant) => {
    const div = document.createElement("div");
    div.innerHTML = `
            <div class="card bg-base-100 shadow-sm">
              <figure>
                <img
                  src="${plant.image}"
                  alt="${plant.name}"
                  title="${plant.name}"
                  class="h-48 object-cover w-full cursor-pointer"
                  onclick="showTreeDetails(${plant.id})"
                />
              </figure>
              <div class="card-body p-3">
                <h2 class="card-title cursor-pointer" onclick="showTreeDetails(${plant.id})">${plant.name}</h2>
                <p class="line-clamp-2">
                  ${plant.description}
                </p>
                <div class="badge badge-outline badge-success my-2">${plant.category}</div>
                <div class="card-actions justify-between items-center">
                   <h2 class="font-bold text-xl text-[#4ade80]">$${plant.price}</h2>
                  <button class="btn btn-primary outline-none" onclick="addToCart(${plant.id}, '${plant.name}', ${plant.price})">Buy Now</button>
                </div>
              </div>
            </div>
        `;
    treesContainer.appendChild(div);
  });
};

const loadCategories = async () => {
  try {
    const res = await fetch(
      "https://openapi.programming-hero.com/api/categories",
    );
    const data = await res.json();
    displayCategories(data);
  } catch (error) {
    console.log(error);
  }
};

const selectCategory = async (id, selectedButton) => {
  loadingSpinner(true);
  // console.log(id, selectedButton);
  const categoryBtns = document.querySelectorAll(
    "#allTreesbtn, .categoryButton",
  );

  categoryBtns.forEach((btn) => {
    btn.classList.remove("btn-primary");
  });
  selectedButton.classList.add("btn-primary");

  try {
    const res = await fetch(
      `https://openapi.programming-hero.com/api/category/${id}`,
    );
    const data = await res.json();
    // console.log(data);
    displayTrees(data.plants);
    loadingSpinner(false);
  } catch (error) {
    console.log(error);
  }
};

allTreesBtn.addEventListener("click", () => {
  loadingSpinner(true);
  // Update active button style
  const allButtons = document.querySelectorAll(
    "#categoriesContainer button, #allTreesbtn",
  );
  //   console.log(allButtons);
  allButtons.forEach((btn) => {
    btn.classList.remove("btn-primary");
  });

  allTreesBtn.classList.add("btn-primary");

  loadTrees();
});

const displayCategories = (data) => {
  const categoryArr = data.categories;
  categoryArr.forEach((category) => {
    const button = document.createElement("button");
    button.classList.add("btn", "btn-outline", "w-full", "categoryButton");
    button.textContent = category.category_name;
    button.onclick = () => selectCategory(category.id, button);
    categoriesContainer.appendChild(button);
  });
};

function addToCart(id, name, price) {
  const existingTree = cart.find((tree) => tree.id === id);
  if (existingTree) {
    existingTree.quantity += 1;
  } else {
    cart.push({
      id,
      name,
      price,
      quantity: 1,
    });
  }
  updateCart();
}

function updateCart() {
  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    emptyCartMessage.classList.remove("hidden");
    totalPrice.textContent = `$${0}`;
    return;
  }
  emptyCartMessage.classList.add("hidden");
  let total = 0;
  cart.forEach((item) => {
    total += item.price * item.quantity;
    const cartItem = document.createElement("div");
    cartItem.className = "card card-body bg-slate-100 font-semibold";
    cartItem.innerHTML = `
     <div class="card card-body bg-slate-100">
                <div class="flex justify-between items-center">
                  <div>
                    <h2 id="">${item.name}</h2>
                    <p id="">$${item.price} * $${item.quantity}</p>
                  </div>
                  <button class="btn btn-ghost" onclick="removeFromCart(${item.id})">X</button>
                </div>
                <p id="" class="text-right font-semibold text-xl">$${item.price * item.quantity}</p>
              </div>
     `;
     cartContainer.appendChild(cartItem);
  });
  totalPrice.textContent = `$${total}`;
}

function removeFromCart(id){
  const updatedCartItems = cart.filter(item => item.id !== id);
  cart = updatedCartItems;
  updateCart();
}

loadCategories();
loadTrees();
