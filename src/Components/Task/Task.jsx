
import {auth,db} from "../FirebaseConfig.js"
import {onAuthStateChanged,signOut} from "firebase/auth"
import {useState,useEffect} from "react"
import {useNavigate,Link} from "react-router-dom"
import {FaArrowLeft,FaTrash} from "react-icons/fa"
import {FaArrowRightFromBracket} from "react-icons/fa6"
import {push,set,ref,onValue,remove} from "firebase/database"
import logo from "../../assets/polykit-removebg.png"
import Navbar from "../Navbar/Navbar"


import "./Task.css"




function Task(){

const taskUser=auth.currentUser;

const[task,setTask]=useState("")
const[tasklist,setTaskList]=useState({})
const[user,setUser]=useState(null)
const[message,setMessage]=useState("Add some tasks today.")
const navigate=useNavigate()



useEffect(()=>{
  const unsubscribed=onAuthStateChanged(auth,(currentUser)=>{
    if(currentUser){
        setUser(currentUser.displayName)
        console.log(currentUser.displayName)

    }
    else{
        navigate("/login")
    }
  })

},[])




// Add task area

function saveTask(e){
    e.preventDefault()

    const user = auth.currentUser 
    console.log(user.uid)

    if(!user){
        return;
    }
    const saveDbRef = ref(db,`polykitdb/${user.uid}/taskfile`)

    const newTask = push(saveDbRef)

    set(newTask,{
        task:task
    })

    alert(task + " task added to database")
   

}


// Display task area


useEffect(()=>{
    const unsubscribed = onAuthStateChanged(auth,(currentUser)=>{
        if(currentUser){
            const displayTaskRef = ref(db,`polykitdb/${currentUser.uid}/taskfile`)

            onValue(displayTaskRef,(snapshot)=>{
                const data = snapshot.val()

                if(data){
                    setTaskList(data)
                }
                else{
                    setTaskList({})
                }
            })

        }
        else{
            alert("You are not currently logged in.")
        }
    })

},[])



// Delete task operation


function removeTask(id){
    const user = auth.currentUser.uid
    console.log(user)

    const removeTaskref = ref(db,`polykitdb/${user}/taskfile/${id}`)
    remove(removeTaskref)
}




function handleLogout(){
    signOut(auth)
    navigate("/")
}

    return(
        <section className="task">
            {user?<Navbar/>:""}
          <div className="logout_and_return_home">
                   
                   <button onClick={handleLogout}><FaArrowRightFromBracket className="logout-icon"/></button>
            </div>
            <Link to="/dashboard"><img src={logo} width="100"/></Link>
            <p className="welcome-text">Welcome back {user} !</p>
            <p className="task-text-con">TASK MANAGER</p>
            <h2>Make room for what matters</h2>
            <p className="task-small-text">Bring structure to your day. Create tasks, oragnise priorities and keep track of your progress 
                width a simple workspace that helps you stay focused and productive
            </p>

            <div className="task-container">
                <h3>{message}</h3>

                <form>
                
                    <input type="text" placeholder="Enter a task eg Learn Javascript" onChange={(e)=>{setTask(e.target.value)}}/>
                    <br />
                    <button onClick={saveTask}>Add a task</button>
                </form>

                <div className="display-task-board">
                   {Object.entries(tasklist).map(([id,item])=>{
                    return(
                        <ul key={id}>
                            <li>{item.task} <FaTrash className="task-trash-icon" onClick={()=>removeTask(id)}/></li>
                        </ul>
                    )
                   })} 
                   
                </div>

            </div>
        </section>
    )
}

export default Task