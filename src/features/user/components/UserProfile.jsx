// import { useState, useEffect } from "react";
// import {
//   CameraIcon,
//   PencilIcon,
//   MapPinIcon,
//   // MailIcon,
// } from "@heroicons/react/24/outline";
// import { motion } from "framer-motion";

// export default function UserProfile({ user, onEdit }) {
//   const [profile, setProfile] = useState(user || {});

//   useEffect(() => {
//     if (user) setProfile(user);
//   }, [user]);

//   if (!profile)
//     return <div className="p-6 text-gray-500">Loading profile...</div>;

//   return (
//     <motion.div
//       className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6 flex flex-col items-center"
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//     >
//       {/* Profile Card */}
//       <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-3xl overflow-hidden">
//         {/* Banner */}
//         <div className="relative h-36 bg-gradient-to-r from-blue-600 to-indigo-600">
//           <button
//             className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition"
//             title="Change cover photo"
//           >
//             <CameraIcon className="w-5 h-5 text-white" />
//           </button>
//         </div>

//         {/* Avatar */}
//         <div className="relative -mt-16 flex flex-col items-center">
//           <div className="relative w-32 h-32">
//             <img
//               src={profile.avatar || "/default-avatar.png"}
//               alt={profile.name}
//               className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-md"
//             />
//             <button
//               className="absolute bottom-1 right-1 bg-blue-600 text-white p-1 rounded-full shadow"
//               title="Change avatar"
//             >
//               <CameraIcon className="w-4 h-4" />
//             </button>
//           </div>

//           {/* Name + Role */}
//           <h2 className="mt-3 text-2xl font-semibold text-gray-800 flex items-center gap-2">
//             {profile.name}
//             <span
//               className={`text-xs font-semibold uppercase px-2 py-0.5 rounded-full ${
//                 profile.role === "organizer"
//                   ? "bg-purple-100 text-purple-600"
//                   : profile.role === "attendee"
//                   ? "bg-green-100 text-green-600"
//                   : "bg-gray-100 text-gray-600"
//               }`}
//             >
//               {profile.role}
//             </span>
//           </h2>

//           {/* Location & Email */}
//           <div className="mt-1 flex flex-col sm:flex-row items-center text-gray-500 text-sm gap-1">
//             {profile.location?.address && (
//               <div className="flex items-center gap-1">
//                 <MapPinIcon className="w-4 h-4" /> {profile.location}
//               </div>
//             )}
//             {profile.email && (
//               <div className="flex items-center gap-1">
//                 <MapPinIcon className="w-4 h-4" /> {profile.email}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Bio */}
//         <div className="p-6 text-center">
//           <p className="text-gray-600 text-sm italic">
//             {profile.bio || "No bio added yet..."}
//           </p>
//         </div>

//         {/* Stats Section */}
//         <div className="border-t px-6 py-4 bg-gray-50 grid grid-cols-3 text-center">
//           <div>
//             <p className="text-lg font-semibold text-gray-800">
//               {profile.totalEvents || 0}
//             </p>
//             <p className="text-xs text-gray-500">Events</p>
//           </div>
//           <div>
//             <p className="text-lg font-semibold text-gray-800">
//               {profile.requestsCompleted || 0}
//             </p>
//             <p className="text-xs text-gray-500">Requests Completed</p>
//           </div>
//           <div>
//             <p className="text-lg font-semibold text-gray-800">
//               {profile.volunteerHours || 0}
//             </p>
//             <p className="text-xs text-gray-500">Volunteer Hours</p>
//           </div>
//         </div>

//         {/* Action Buttons */}
//         <div className="p-6 flex justify-center gap-4">
//           <button
//             onClick={onEdit}
//             className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
//           >
//             <PencilIcon className="w-4 h-4" />
//             Edit Profile
//           </button>
//         </div>
//       </div>
//     </motion.div>
//   );
// }
