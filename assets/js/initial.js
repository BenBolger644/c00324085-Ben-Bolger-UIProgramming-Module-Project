if (typeof(Storage) !== "undefined")
{
    const username = localStorage.getItem('username');
    const score = localStorage.getItem('score');

    const skipModal = sessionStorage.getItem('skipSessionModal');
    if (skipModal)
    {
        sessionStorage.removeItem('skipSessionModal');
    }

    if (username && !skipModal)
    {
        let form = document.forms["helloForm"];
        form.style.display = "none";
        let modal = document.getElementById("modal");
        let modalContent = modal.children[0].children[2];
        modal.style.display = "block";
        modalContent.innerHTML = "username: " + username + "<br>" + "score: " + score + "/8";
        let header = document.getElementById("main-header");
        header.innerHTML = ""Hello " + username;"
        let validateButton = document.getElementsByClassName("saved-data-accept")[0];
        let dismissButton = document.getElementsByClassName("saved-data-refusal")[0];
        validateButton.onclick = function()
        {
            window.location.href = "gameplay.html";
        }
        dismissButton.onclick = function()
        {
            modal.style.display = "none";
            form.style.display = "block";
            localStorage.clear();
        }
    }
    else
    {
        console.log("no data in localStorage, loading new session");
    }
}
else
{
    console.log("Local Storage is not supported");
}

function validateForm()
{
    var x = document.forms["helloForm"]["name"].value;
    if (x == "")
    {
        alert("Please tell us your name");
        return false
    }
    else
    {
        alert("Hello there " + document.forms["helloForm"]["name"].value);
    }
    localStorage.setItem("username", x);
}