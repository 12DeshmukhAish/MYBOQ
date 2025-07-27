
import React, { useState, useEffect, useMemo } from 'react';

import Select from 'react-select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faSpinner, faHourglassHalf, faFlagCheckered, faStar, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FaWhatsapp } from "react-icons/fa";
import Stepper from './Stepper';
import toast, { Toaster } from 'react-hot-toast';
import { API_BASE_URL} from '../config';
import ContactModal from './Contact';

const EstimateForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [workName, setWorkName] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedSSR, setSelectedSSR] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
const [selectedArea, setSelectedArea] = useState('');
  const [areaPercentage, setAreaPercentage] = useState('0');
  const [areas, setAreas] = useState([
    { value: "", label: "Select Area", percentage: "0" }
  ]);
const [states, setStates] = useState([{ value: "", label: "Select State", tin: "" }]);
const [departments, setDepartments] = useState([{ value: "", label: "Select Department" }]);
const [ssrOptions, setSSROptions] = useState([{ value: "", label: "Select SSR" }]);
const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [workOrderId, setWorkOrderId] = useState('');
   const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [preparedBySignature, setPreparedBySignature] = useState("");
  const [checkedBySignature, setCheckedBySignature] = useState("");
  const [showPreparedBySuggestions, setShowPreparedBySuggestions] = useState(false);
  const [showCheckedBySuggestions, setShowCheckedBySuggestions] = useState(false);
  const [preparedBySuggestions, setPreparedBySuggestions] = useState([]);
  const [checkedBySuggestions, setCheckedBySuggestions] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [isMultipleFloor, setIsMultipleFloor] = useState(false);
  const [showMultipleFloorCheckbox, setShowMultipleFloorCheckbox] = useState(false);
  const [formResetKey, setFormResetKey] = useState(0);
  const isEditMode = localStorage.getItem("editMode") === "true";
  const isDuplicateMode = localStorage.getItem("duplicateMode") === "true";
  const existingRevisionId = localStorage.getItem("reviseId");
  const currentWorkorderId = localStorage.getItem("workorderId");
  // Inside generateCustomID
const userId = localStorage.getItem("Id") ;
   const jwtToken = localStorage.getItem('authToken');
  // const API_BASE_URL = "https://24.101.103.87:8082/api";

  

  
useEffect(() => {
  const fetchStates = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/master/state`, {
        method: 'GET',
        headers: {
          'Accept': '*/*',
          'Authorization': `Bearer ${jwtToken}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Transform API data to match the expected format
      const transformedStates = [
        { value: "", label: "Select State", tin: "" },
        ...data.map(item => ({
          value: item.state,
          label: item.state,
          tin: item.stateTin.toString(),
          id: item.id
        }))
      ];

      setStates(transformedStates);
    } catch (err) {
      console.error('Error fetching states:', err);
      toast.error('Failed to load states. Please try again.');
      // Fallback to default state
      setStates([{ value: "", label: "Select State", tin: "" }]);
    }
  };

  if (jwtToken) {
    fetchStates();
  }
}, [jwtToken]);
// Fetch Departments from API
useEffect(() => {
  const fetchDepartments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/departments`, {
        method: 'GET',
        headers: {
          'Accept': '*/*',
          'Authorization': `Bearer ${jwtToken}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Get unique department names only
      const uniqueDepartments = [...new Set(data.map(item => item.departmentName))];
      
      // Transform API data to match the expected format
      const transformedDepartments = [
        { value: "", label: "Select Department" },
        ...uniqueDepartments.map(deptName => ({
          value: deptName,
          label: deptName
        }))
      ];

      setDepartments(transformedDepartments);
    } catch (err) {
      console.error('Error fetching departments:', err);
      toast.error('Failed to load departments. Please try again.');
      // Fallback to default department
      setDepartments([{ value: "", label: "Select Department" }]);
    }
  };

  if (jwtToken) {
    fetchDepartments();
  }
}, [jwtToken]);
useEffect(() => {
  const fetchSSROptions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/ssr`, {
        method: 'GET',
        headers: {
          'Accept': '*/*',
          'Authorization': `Bearer ${jwtToken}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // ✅ FIXED: Use ssrId as value but show only ssrName in label
      const transformedSSROptions = [
        { value: "", label: "Select SSR", ssrId: null },
        ...data.map(item => ({
          value: item.ssrId.toString(), // Use ssrId as unique identifier
          label: item.ssrName, // ✅ Show only SSR name, no ID
          ssrId: item.ssrId,
          ssrName: item.ssrName,
          createdDate: item.createdDate,
          createdBy: item.createdBy
        }))
      ];

      setSSROptions(transformedSSROptions);
    } catch (err) {
      console.error('Error fetching SSR options:', err);
      toast.error('Failed to load SSR options. Please try again.');
      setSSROptions([{ value: "", label: "Select SSR", ssrId: null }]);
    }
  };

  if (jwtToken) {
    fetchSSROptions();
  }
}, [jwtToken]);
  useEffect(() => {
    if (selectedState) {
      generateCustomID();
    }
  }, [selectedState]);
  useEffect(() => {
  const fetchAreas = async () => {
    if (!selectedSSR || !ssrOptions.length) {
      setAreas([{ value: "", label: "Select Area", percentage: "0" }]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Find the selected SSR object to get the ssrId
      const selectedSSRObj = ssrOptions.find(ssr => ssr.value === selectedSSR);
      if (!selectedSSRObj) {
        setAreas([{ value: "", label: "Select Area", percentage: "0" }]);
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/geo-specific-areas/BySsrId/${selectedSSRObj.ssrId}`, {
        method: 'GET',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Transform API data to match the expected format
      const transformedAreas = [
        { value: "", label: "Select Area", percentage: "0" },
        ...data.map(item => ({
          value: item.areaDescription,
          label: item.areaDescription,
          percentage: item.percentageRate.toString(),
          areaId: item.areaId,
          ssrId: item.ssrId
        }))
      ];

      setAreas(transformedAreas);
      setError(null);
    } catch (err) {
      console.error('Error fetching areas:', err);
      setError('Failed to load areas. Please try again.');
      // Fallback to empty state with just the default option
      setAreas([{ value: "", label: "Select Area", percentage: "0" }]);
    } finally {
      setLoading(false);
    }
  };

  fetchAreas();
}, [selectedSSR, ssrOptions, jwtToken]);
  useEffect(() => {
    const savedArea = localStorage.getItem("form_selectedArea");
    if (savedArea && areas.length > 1) {
      setSelectedArea(savedArea);
      const areaObj = areas.find(area => area.value === savedArea);
      setAreaPercentage(areaObj ? areaObj.percentage : '0');
    }
  }, [areas]);

  const handleAreaChange = (e) => {
    const selectedValue = e.target.value;
    setSelectedArea(selectedValue);
    localStorage.setItem("form_selectedArea", selectedValue);
    
    const areaObj = areas.find(area => area.value === selectedValue);
    setAreaPercentage(areaObj ? areaObj.percentage : '0');
  };


 useEffect(() => {
  const isEditMode = localStorage.getItem("editMode") === "true";
  
  if (isEditMode) {
    // Edit mode - load from edit_ prefixed localStorage
    setWorkName(localStorage.getItem("edit_nameOfWork") || "");
    setSelectedState(localStorage.getItem("edit_state") || "");
    setSelectedDept(localStorage.getItem("edit_department") || "");
    setSelectedSSR(localStorage.getItem("edit_ssr") || ""); // ✅ FIXED: Use edit_ssr
    setSelectedArea(localStorage.getItem("edit_area") || "General Area");
    setPreparedBySignature(localStorage.getItem("edit_preparedBy") || "");
    setCheckedBySignature(localStorage.getItem("edit_checkedBy") || "");
    
    const chapterVal = localStorage.getItem("edit_chapter") || "";
    const savedMultifloor = localStorage.getItem("edit_multifloor");
    setSelectedChapter(chapterVal);
    
    // ✅ FIXED: Use chapterVal instead of savedChapter (which was undefined)
    if (chapterVal && chapters.length > 0) {
      const chapterObj = chapters.find(ch => ch.chapterId.toString() === chapterVal);
      if (chapterObj && chapterObj.chapterCategory.toLowerCase().includes("building work")) {
        setShowMultipleFloorCheckbox(true);
        setIsMultipleFloor(savedMultifloor === "1" || savedMultifloor === "true");
      } else {
        setShowMultipleFloorCheckbox(false);
        setIsMultipleFloor(false);
      }
    }
    
    setWorkOrderId(localStorage.getItem("autogenerated") || "");
  } else {
    // New form mode - load from form_ prefixed localStorage
    setWorkName(localStorage.getItem("form_workName") || "");
    setSelectedState(localStorage.getItem("form_selectedState") || "");
    setSelectedDept(localStorage.getItem("form_selectedDept") || "");
    setSelectedSSR(localStorage.getItem("form_selectedSSR") || ""); // ✅ FIXED: Use form_selectedSSR
    setSelectedArea(localStorage.getItem("form_selectedArea") || "General Area");
    setPreparedBySignature(localStorage.getItem("form_preparedBySignature") || "");
    setCheckedBySignature(localStorage.getItem("form_checkedBySignature") || "");
    
    const chapterVal = localStorage.getItem("form_selectedChapter") || "";
    setSelectedChapter(chapterVal);
    
    // Handle building work checkbox for new forms too
    if (chapterVal && chapters.length > 0) {
      const chapterObj = chapters.find(ch => ch.chapterId.toString() === chapterVal);
      if (chapterObj && chapterObj.chapterCategory.toLowerCase().includes("building work")) {
        setShowMultipleFloorCheckbox(true);
        setIsMultipleFloor(false); // Default to unchecked for new forms
      } else {
        setShowMultipleFloorCheckbox(false);
        setIsMultipleFloor(false);
      }
    }
  }
}, [chapters]);
  useEffect(() => {
  // Load signature history from localStorage
  const savedPreparedBy = JSON.parse(localStorage.getItem("signatureHistory_preparedBy") || "[]");
  const savedCheckedBy = JSON.parse(localStorage.getItem("signatureHistory_checkedBy") || "[]");
  
  setPreparedBySuggestions(savedPreparedBy);
  setCheckedBySuggestions(savedCheckedBy);
}, []);
  // Handle area change
  // const handleAreaChange = (e) => {
  //   const selectedAreaValue = e.target.value;
  //   setSelectedArea(selectedAreaValue);
  //   const areaObj = areas.find(area => area.value === selectedAreaValue);
  //   setAreaPercentage(areaObj ? areaObj.percentage : '0');
  //   toast.success(`Area percentage set to ${areaObj ? areaObj.percentage : '0'}%`);
  // };
  
  // Fetch chapters on component mount
useEffect(() => {
  const fetchChapters = async () => {
    // ✅ IMPROVED: Better condition check
    if (!selectedSSR || selectedSSR === "" || !ssrOptions.length) {
      setChapters([]);
      setShowMultipleFloorCheckbox(false);
      setIsMultipleFloor(false);
      return;
    }

    try {
      toast.loading('Fetching chapters...', { id: 'chapters' });
      
      const ssrId = selectedSSR; // selectedSSR now contains ssrId directly
      
      const response = await fetch(`${API_BASE_URL}/api/chapters/BySsrId/${ssrId}`, {
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Accept": "*/*"
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setChapters(data);
      
      // ✅ FIXED: Don't reset chapter selection if we're in edit mode and loading initial data
      const isEditMode = localStorage.getItem("editMode") === "true";
      if (!isEditMode) {
        setSelectedChapter("");
        localStorage.removeItem("form_selectedChapter");
        setShowMultipleFloorCheckbox(false);
        setIsMultipleFloor(false);
      }
      
      toast.success('Chapters loaded successfully!', { id: 'chapters' });
    } catch (error) {
      console.error("Error fetching chapters:", error);
      toast.error(`Failed to fetch chapters: ${error.message}`, { id: 'chapters' });
      setChapters([]);
      setShowMultipleFloorCheckbox(false);
      setIsMultipleFloor(false);
    }
  };

  fetchChapters();
}, [selectedSSR, ssrOptions, jwtToken]); 
// const uniqueChapters = useMemo(() => {
//   const seen = new Set();
//   return chapters.filter(chapter => {
//     const key = `${chapter.chapterId}-${chapter.chapterCategory}`;
//     if (seen.has(key)) {
//       return false;
//     }
//     seen.add(key);
//     return true;
//   });
// }, [chapters]);
  
  // Generate custom ID function
  const generateCustomID = () => {
    const now = new Date();
    
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    const selectedStateObj = states.find(state => state.value === selectedState);
    const tin = selectedStateObj ? selectedStateObj.tin : "00";
    
    const wo = "WO";
    
    // Get userId from localStorage or use default
    const userId = localStorage.getItem("Id") ;
    
    const finalID = `${tin}${wo}${year}${month}${day}${hours}${minutes}${seconds}${userId}`;
    setWorkOrderId(finalID);
    toast.success('Estimate ID generated');
  };
  const handleManualRedirect = () => {
    const isEditMode = localStorage.getItem("editMode") === "true";
    const reviseId = localStorage.getItem("reviseId");
    if (isEditMode && reviseId) {
      window.location.href = "/subestimate";
    }
  };
  const uniqueChapters = useMemo(() => {
    return chapters.reduce((acc, current) => {
      const exists = acc.find(item => item.chapterCategory === current.chapterCategory);
      if (!exists) acc.push(current);
      return acc;
    }, []);
  }, [chapters]);
  const isEstimateComplete = () => {
  return workName.trim() && 
         selectedState.trim() && 
         selectedDept.trim() && 
         selectedSSR.trim() && 
         selectedChapter.trim() && 
         selectedArea.trim() && 
         preparedBySignature.trim() && 
         checkedBySignature.trim();
};
  // Handle next step with validation
  const handleNextStep = (step) => {
    if (currentStep === 1) {
      if (!workName.trim()) {
        toast.error("Please enter the 'Name of Work' before proceeding!");
        return;
      }
      if (!selectedState.trim()) {
        toast.error("Please Select the 'State' before proceeding!");
        return;
      }
      if (!selectedDept.trim()) {
        toast.error("Please Select the 'Department' before proceeding!");
        return;
      }
      toast.success("Step 1 completed successfully!");
    }
    
    setCurrentStep(step);
  };
  
  // Handle previous step
  const handlePrevStep = (step) => {
    setCurrentStep(step);
    toast('Previous step', {
  icon: 'ℹ️',
  style: {
    background: '#e3f2fd',
    color: '#1976d2',
  },
});
  };
  // Handle WhatsApp button click
  const handleWhatsApp = () => {
    setIsContactModalOpen(true);
  };

  // Handle modal close
  const handleCloseModal = () => {
    setIsContactModalOpen(false);
  };
  // Format date for API calls
  const getFormattedDate = () => {
    const now = new Date();
    
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  const updateRevision = async (revisionId, updateFields) => {
    toast.loading('Updating revision...');
    try {
      const payload = {
        ...updateFields, // fields you want to update
        updatedDate: getFormattedDate(),
        updatedBy: Number(userId)
      };
      const response = await fetch(`${API_BASE_URL}/api/workorder-revisions/${revisionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${jwtToken}` },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Failed to update revision");
      toast.dismiss();
      toast.success("Revision updated!");
      // Optionally: redirect or update local state
    } catch (err) {
      toast.dismiss();
      toast.error(err.message || "Failed to update revision");
    }
  };
  
  const getNextRevisionNumber = async (workorderId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/workorder-revisions/ByWorkorderId/${workorderId}`, {
        headers: { "Authorization": `Bearer ${jwtToken}` }
      });
      const revisions = await response.json();
      const valid = revisions.filter(r => r.deletedFlag?.toLowerCase() !== "yes" && r.reviseNumber);
      const maxRev = valid.map(r => parseFloat(r.reviseNumber)).sort((a, b) => b - a)[0] || 1.0;
      return `${Math.floor(maxRev + 1)}.0`;
    } catch (err) {
      console.error("Failed to get next revision number", err);
      return "1.0";
    }
  };
  
  // Check for duplicate revision number (excluding current revision being edited)
  const saveSignatureToHistory = (type, value) => {
    if (!value.trim()) return;
    
    // Get current history array
    const historyKey = `signatureHistory_${type}`;
    const currentHistory = JSON.parse(localStorage.getItem(historyKey) || "[]");
    
    // Only add if it's not already in the list
    if (!currentHistory.includes(value)) {
      // Add to beginning of the array (most recent first)
      const updatedHistory = [value, ...currentHistory];
      
      // Limit to 10 items to prevent localStorage from growing too large
      const limitedHistory = updatedHistory.slice(0, 10);
      
      // Save updated history
      localStorage.setItem(historyKey, JSON.stringify(limitedHistory));
      
      // Update state
      if (type === "preparedBy") {
        setPreparedBySuggestions(limitedHistory);
      } else {
        setCheckedBySuggestions(limitedHistory);
      }
    }
  };
  
  // ✅ FIXED: Handle signature selection - removed setTimeout delay
  const handleSelectSignature = (type, value) => {
    if (type === "preparedBy") {
      setPreparedBySignature(value);
      setShowPreparedBySuggestions(false);
      localStorage.setItem("form_preparedBySignature", value);
    } else {
      setCheckedBySignature(value);
      setShowCheckedBySuggestions(false);
      localStorage.setItem("form_checkedBySignature", value);
    }
  };

  const createInitialRevision = async (workorderId) => {
    const revisionPayload = {
      workorderId: Number(workorderId),
      reviseNumber: "1.0", // Always start new work order with 1.0 revision
      createdDate: getFormattedDate(),
      createdBy: Number(userId),
      updatedDate: getFormattedDate(),
      updatedBy: Number(userId),
      currentFlag: false,
      pdfLocation: "",
      revisionStage: "started",
      revisionStatus: "pending",
      deletedFlag: "no"
    };
    const response = await fetch(`${API_BASE_URL}/api/workorder-revisions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${jwtToken}` },
      body: JSON.stringify(revisionPayload)
    });
    if (!response.ok) throw new Error("Failed to create revision");
    const data = await response.json();
    localStorage.setItem("reviseId", data.id);
    localStorage.setItem("reviseno", data.reviseNumber);
    return data;
  };
  

  const duplicateRevision = async (workorderId, prevRevisionId) => {
    toast.loading('Duplicating revision...');
    try {
      const nextRev = await getNextRevisionNumber(workorderId);
  
      const payload = {
        workorderId: Number(workorderId),
        reviseNumber: nextRev,
        createdDate: getFormattedDate(),
        createdBy: Number(userId),
        updatedDate: getFormattedDate(),
        updatedBy: Number(userId),
        currentFlag: false,
        pdfLocation: "",
        revisionStage: "started",
        revisionStatus: "pending",
        deletedFlag: "no"
        // Optionally copy data from previous revision (fetch with prevRevisionId if you want)
      };
      const response = await fetch(`${API_BASE_URL}/api/workorder-revisions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${jwtToken}` },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Failed to duplicate revision");
      const data = await response.json();
      // Save as "active" revision
      localStorage.setItem("reviseId", data.id);
      localStorage.setItem("reviseno", data.reviseNumber);
      toast.dismiss();
      toast.success(`Revision ${nextRev} created`);
      window.location.href = "/subestimate"; // or wherever your edit form is
    } catch (err) {
      toast.dismiss();
      toast.error(err.message || "Failed to duplicate revision");
    }
  };
  
  
  
  // Add work function (API call)

const addWork = async () => {
  if (!selectedSSR || !selectedChapter || !selectedArea || !preparedBySignature.trim() || !checkedBySignature.trim()) {
    toast.error("Fill all required fields before proceeding!");
    return;
  }

  const createdDate = getFormattedDate();
  const userIdNum = Number(userId);

  try {
    if (isEditMode && existingRevisionId) {
      // ✅ Edit mode: Update the current revision via PUT
      toast.loading('Updating revision...');
      const updatePayload = {
        id: Number(existingRevisionId),
        workorderId: Number(currentWorkorderId),
        reviseNumber: localStorage.getItem("reviseno") || "1.0",
        updatedDate: createdDate,
        updatedBy: userIdNum,
        createdBy: userIdNum,
        createdDate: createdDate,
        currentFlag: true,
        deletedFlag: "no",
        pdfLocation: "",
        revisionStage: "started",
        revisionStatus: "pending"
      };

      const response = await fetch(`${API_BASE_URL}/api/workorder-revisions/${existingRevisionId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify(updatePayload)
      });

      if (!response.ok) throw new Error("Failed to update revision");
      toast.dismiss();
      toast.success("Revision updated successfully!");
      localStorage.removeItem("editMode");
      setTimeout(() => window.location.href = "/subestimate", 1000);
      return;
    }

    if (isDuplicateMode) {
      // ✅ Duplicate Mode: Create a new revision for existing work order
      toast.loading("Creating duplicated revision...");
      const nextRev = await getNextRevisionNumber(currentWorkorderId);

      const dupPayload = {
        workorderId: Number(currentWorkorderId),
        reviseNumber: nextRev,
        createdDate,
        updatedDate: createdDate,
        createdBy: userIdNum,
        updatedBy: userIdNum,
        currentFlag: false,
        pdfLocation: "",
        revisionStage: "started",
        revisionStatus: "pending",
        deletedFlag: "no"
      };

      const response = await fetch(`${API_BASE_URL}/api/workorder-revisions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify(dupPayload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to duplicate revision");

      localStorage.setItem("reviseId", data.id);
      localStorage.setItem("reviseno", data.reviseNumber);
      localStorage.removeItem("duplicateMode");

      toast.dismiss();
      toast.success(`Revision ${data.reviseNumber} created`);
      setTimeout(() => window.location.href = "/subestimate", 1000);
      return;
    }

    // ✅ New Mode: Create WorkOrder and Initial Revision (1.0)
    toast.loading('Creating new estimate...');
    const workOrderPayload = {
  workOrderID: workOrderId,
  nameOfWork: workName,
  state: selectedState,
  ssr: selectedSSR,
  chapterId: parseInt(selectedChapter, 10),
  area: selectedArea,
  createdBy: userIdNum,
  preparedBySignature,
  checkedBySignature,
  createdDate,
  department: selectedDept,
  deletedFlag: 0,
  status: "started",
  multifloor: showMultipleFloorCheckbox ? (isMultipleFloor ? 1 : 0) : 0
  // ✅ Removed fkSsrId as it's not in the API structure
};


    const workRes = await fetch(`${API_BASE_URL}/api/workorders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${jwtToken}`
      },
      body: JSON.stringify(workOrderPayload)
    });

    const workData = await workRes.json();
    if (!workRes.ok) throw new Error(workData.message || "Work order creation failed");

    localStorage.setItem("workorderId", workData.id);
    localStorage.setItem("autogenerated", workOrderId);
    localStorage.setItem("status", "started");
    localStorage.setItem("chapter", selectedChapter);
    localStorage.setItem("ssr", selectedSSR);
    localStorage.setItem("area", selectedArea);
    localStorage.setItem("revisionStage", "started");

    // Now create revision 1.0
    const revPayload = {
      workorderId: Number(workData.id),
      reviseNumber: "1.0",
      createdDate,
      updatedDate: createdDate,
      createdBy: userIdNum,
      updatedBy: userIdNum,
      currentFlag: false,
      pdfLocation: "",
      revisionStage: "started",
      revisionStatus: "pending",
      deletedFlag: "no"
    };

    const revRes = await fetch(`${API_BASE_URL}/api/workorder-revisions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${jwtToken}`
      },
      body: JSON.stringify(revPayload)
    });

    const revData = await revRes.json();
    if (!revRes.ok) throw new Error(revData.message || "Failed to create revision");

    localStorage.setItem("reviseId", revData.id);
    localStorage.setItem("reviseno", revData.reviseNumber);

    toast.dismiss();
    toast.success("Work Order & Revision Created!");
    setTimeout(() => window.location.href = "/subestimate", 1000);
  } catch (error) {
    toast.dismiss();
    toast.error(error.message || "Something went wrong.");
  }
};


  // Function to send data to another API (workorder-revisions)
  const sendToAnotherAPI = async (workorderId, forcedRevision = null) => {
    try {
      const revisionToast = toast.loading('Creating work order revision...');
      const userId = localStorage.getItem("Id") ;
      const currentDate = getFormattedDate();
  
      const reviseNumber = forcedRevision || await getNextRevisionNumber(workorderId);
  
      const revisionPayload = {
        workorderId: Number(workorderId),
        reviseNumber: reviseNumber,
        createdDate: currentDate,
        createdBy: Number(userId),
        updatedDate: currentDate,
        updatedBy: Number(userId),
        currentFlag: false,
        pdfLocation: "",
        revisionStage: "started",
        revisionStatus: "pending",
        deletedFlag: "no"
      };
  
      const revisionResponse = await fetch(`${API_BASE_URL}/api/workorder-revisions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify(revisionPayload)
      });
  
      if (!revisionResponse.ok) {
        const errorText = await revisionResponse.text();
        throw new Error(`Failed to create revision: ${revisionResponse.status} ${errorText}`);
      }
  
      const revisionData = await revisionResponse.json();
      localStorage.setItem("reviseId", revisionData.id);
      localStorage.setItem("reviseno", revisionData.reviseNumber);
  
      toast.dismiss(revisionToast);
      toast.success("Work order revision created successfully!");
    } catch (error) {
      console.error("Error creating revision:", error);
      toast.error(`Failed to create revision: ${error.message}`);
    }
  };
  
  
  return (
    <div className="bg-white min-h-screen">
      {/* Toast Container */}
      <Toaster 
  position="top-right"
  toastOptions={{
    duration: 3000,
    style: {
      background: '#fff',
      color: '#363636',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      borderRadius: '8px',
      padding: '12px 16px',
    },
    success: {
      duration: 3000,
      style: {
        border: '1px solid #10B981',
      },
      iconTheme: {
        primary: '#10B981',
        secondary: 'white',
      },
    },
    error: {
      duration: 4000,
      style: {
        border: '1px solid #EF4444',
      },
      iconTheme: {
        primary: '#EF4444',
        secondary: 'white',
      },
    },
  }}
/>
      
      <div className="container mx-auto p-4">
        <div className="main-content">
          
          <div className="mb-6">
            <div className="mb-6 mt-2 p-4 border border-gray-300 rounded bg-white shadow">
              <Stepper 
  currentStep={currentStep} 
  onStepClick={(stepId) => {
    if (stepId < currentStep) {
      setCurrentStep(stepId); // Go back freely
    } else if (stepId > currentStep) {
      // ✅ NEW: Check if estimate is complete before allowing forward navigation
      if (currentStep === 2 && !isEstimateComplete()) {
        toast.error("Please complete all estimate fields before proceeding to the next step!");
        return;
      }
      handleNextStep(stepId); // Apply forward step validation
    }
  }} 
/>
            </div>
          </div>
          
          {/* Form Container */}
          <div className="border border-gray-300 rounded-lg p-6 mt-4 shadow-sm">
            <h6 className="text-base font-medium mb-4">Create New Estimate</h6>
            
            {/* Step 1 */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h5 className="text-lg font-medium mb-4">Step 1: WorkName</h5>
                
                <div className="mb-4">
                  <label htmlFor="workname" className="block mb-1 font-medium">Name of Work:</label>
                  <textarea 
                    id="workname" 
                    className="w-full p-2 border border-gray-300 rounded-md" 
                    value={workName}
                    onChange={(e) => {
                      setWorkName(e.target.value);
                      localStorage.setItem("form_workName", e.target.value);
                    }}
                    
                  />
                </div>
                
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  <div>
    <label htmlFor="state" className="block mb-1 font-medium">State:</label>
    <select
      id="state"
      className="w-full p-2 border border-gray-300 rounded-md"
      value={selectedState}
      onChange={(e) => {
        setSelectedState(e.target.value);
        localStorage.setItem("form_selectedState", e.target.value);
      }}
    >
      {states.map((state) => (
        <option key={state.value || state.id} value={state.value} data-tin={state.tin}>
          {state.label}
        </option>
      ))}
    </select>
  </div>
                  
                  
                                   
 
                                   
  <div>
    <label htmlFor="dept" className="block mb-1 font-medium">Department:</label>
    <select
      id="dept"
      className="w-full p-2 border border-gray-300 rounded-md"
      value={selectedDept}
      onChange={(e) => {
        setSelectedDept(e.target.value);
        localStorage.setItem("form_selectedDept", e.target.value);
      }}
    >
      {departments.map((dept) => (
        <option key={dept.value || dept.id} value={dept.value}>
          {dept.label}
        </option>
      ))}
    </select>
  </div>
</div>      
                
                <button 
                  className="mt-6 px-6 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition"
                  onClick={() => handleNextStep(2)}
                >
                  Next
                </button>
              </div>
            )}
            
            {/* Step 2 */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <h5 className="text-lg font-medium mb-4">Step 2: Select SSR Area And Signature</h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="WorkOrder" className="block mb-1 font-medium">Estimate ID:</label>
              
                    <input 
                      type="text" 
                      className="w-full p-2 border border-gray-300 rounded-md bg-gray-100"
                      id="WorkOrder" 
                      value={workOrderId} 
                      readOnly 
                    />
                  </div>
                  
                              

<div>
  <label htmlFor="ssr" className="block mb-1 font-medium">SSR:</label>
 <Select
  id="ssr"
  options={ssrOptions}
  value={ssrOptions.find(opt => opt.value === selectedSSR) || null}
  onChange={(selectedOption) => {
    if (selectedOption && selectedOption.value !== "") {
      setSelectedSSR(selectedOption.value); // This is ssrId
      
      // ✅ FIXED: Use consistent localStorage keys
      const isEditMode = localStorage.getItem("editMode") === "true";
      
      if (isEditMode) {
        localStorage.setItem("edit_ssr", selectedOption.value); // Store ID
        localStorage.setItem("edit_ssrName", selectedOption.label); // Store Name
      } else {
        localStorage.setItem("form_selectedSSR", selectedOption.value); // ✅ FIXED: Use form_selectedSSR
        localStorage.setItem("form_ssrName", selectedOption.label); // Store Name
      }
      
      // Reset dependent selections for new forms
      if (!isEditMode) {
        setSelectedChapter("");
        localStorage.removeItem("form_selectedChapter");
        setShowMultipleFloorCheckbox(false);
        setIsMultipleFloor(false);
      }
    } else {
      setSelectedSSR("");
      const isEditMode = localStorage.getItem("editMode") === "true";
      
      if (isEditMode) {
        localStorage.removeItem("edit_ssr");
        localStorage.removeItem("edit_ssrName");
        setSelectedChapter("");
        localStorage.removeItem("edit_selectedChapter");
      } else {
        localStorage.removeItem("form_selectedSSR"); // ✅ FIXED: Use form_selectedSSR
        localStorage.removeItem("form_ssrName");
        setSelectedChapter("");
        localStorage.removeItem("form_selectedChapter");
      }
      
      setShowMultipleFloorCheckbox(false);
      setIsMultipleFloor(false);
    }
  }}
  placeholder="Select SSR"
  className="react-select-container"
  classNamePrefix="react-select"
  isClearable
  isSearchable
/>
</div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
               <div>
  <label htmlFor="chapters" className="block mb-1 font-medium">Chapter:</label>

  {chapters.length > 0 ? (
    <>
      <select
        key={`chapter-${selectedSSR}-${formResetKey}`} // Better key for reset
        id="chapters"
        className="w-full p-2 border border-gray-300 rounded-md"
        value={selectedChapter}
        onChange={(e) => {
          const selectedValue = e.target.value;
          setSelectedChapter(selectedValue);
          
          if (selectedValue) {
            localStorage.setItem("form_selectedChapter", selectedValue);
            
            // Find selected chapter object
            const selectedChapterObj = uniqueChapters.find(
              ch => ch.chapterId.toString() === selectedValue
            );
            
            if (selectedChapterObj) {
              const categoryLower = selectedChapterObj.chapterCategory.trim().toLowerCase();
              
              if (categoryLower.includes("building work")) {
                setShowMultipleFloorCheckbox(true);
                
                // ✅ FIXED: Check for edit mode multifloor value
                const savedMultifloor = localStorage.getItem("edit_multifloor");
                if (savedMultifloor) {
                  setIsMultipleFloor(savedMultifloor === "1" || savedMultifloor === "true");
                } else {
                  setIsMultipleFloor(false); // Default for new entries
                }
                
                toast.success("Chapter 'Building Work' selected. Multiple Floor checkbox available.");
              } else {
                setShowMultipleFloorCheckbox(false);
                setIsMultipleFloor(false);
                localStorage.removeItem("edit_multifloor");
              }
            }
          } else {
            localStorage.removeItem("form_selectedChapter");
            setShowMultipleFloorCheckbox(false);
            setIsMultipleFloor(false);
            localStorage.removeItem("edit_multifloor");
          }
        }}
      >
        <option value="">Select Chapter</option>
        {uniqueChapters.map((chapter) => (
          <option key={`${chapter.chapterId}-${chapter.chapterCategory}`} value={chapter.chapterId}>
            {chapter.chapterCategory}
          </option>
        ))}
      </select>

      {/* ✅ FIXED: Multiple Floor Checkbox with proper state management */}
      {showMultipleFloorCheckbox && (
        <div className="mt-2">
          <div className="flex items-center">
            <input
              id="multipleFloor"
              type="checkbox"
              className="mr-2 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              checked={isMultipleFloor}
              onChange={(e) => {
                const newValue = e.target.checked;
                setIsMultipleFloor(newValue);
                
                // Save to localStorage for form persistence
                localStorage.setItem("edit_multifloor", newValue ? "1" : "0");
              }}
            />
            <label htmlFor="multipleFloor" className="text-sm font-medium text-gray-700">
              Multiple Floor
            </label>
          </div>
        </div>
      )}
    </>
  ) : selectedSSR ? (
    <p className="text-sm text-blue-500">Loading chapters...</p>
  ) : (
    <p className="text-sm text-gray-500">Please select an SSR first</p>
  )}
</div>

                  
                   <div>
      <label htmlFor="area" className="block mb-1 font-medium">
        Specified Area
      </label>
      
      {loading ? (
        <div className="w-full p-2 border border-gray-300 rounded-md bg-gray-100">
          Loading areas...
        </div>
      ) : error ? (
        <div>
          <select
            id="area"
            className="w-full p-2 border border-red-300 rounded-md"
            value={selectedArea}
            onChange={handleAreaChange}
            disabled
          >
            <option value="">Error loading areas</option>
          </select>
          <p className="mt-1 text-red-500 text-sm">{error}</p>
        </div>
      ) : (
        <select
          id="area"
          className="w-full p-2 border border-gray-300 rounded-md"
          value={selectedArea}
          onChange={handleAreaChange}
        >
          {areas.map((area, index) => (
            <option
              key={area.areaId || index}
              value={area.value}
            >
              {area.label}
            </option>
          ))}
        </select>
      )}
      
      <p className="mt-2 font-bold">
        Selected Area Percentage: <span>{areaPercentage}%</span>
      </p>
    </div>
                </div>
                
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
  <div className="relative">
    <label htmlFor="preparedBySignature" className="block mb-1 font-medium">
      Prepared By:
    </label>
    <textarea
      placeholder="Prepared By..."
      className="w-full p-2 border border-gray-300 rounded-md"
      rows="5"
      id="preparedBySignature"
      value={preparedBySignature}
      onChange={(e) => {
        setPreparedBySignature(e.target.value);
        localStorage.setItem("form_preparedBySignature", e.target.value);
      }}
      onFocus={() => setShowPreparedBySuggestions(true)}
      onBlur={() => {
        // Save to history when field loses focus (only if has content)
        if (preparedBySignature.trim()) {
          saveSignatureToHistory("preparedBy", preparedBySignature.trim());
        }
        // Delay hiding suggestions to allow clicking
        setTimeout(() => setShowPreparedBySuggestions(false), 200);
      }}
    ></textarea>
      
      {/* Suggestions dropdown for Prepared By */}
   {showPreparedBySuggestions && preparedBySuggestions.length > 0 && (
      <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
        {preparedBySuggestions.map((suggestion, index) => (
          <div 
            key={index}
            className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
            onMouseDown={(e) => e.preventDefault()} // Prevent blur
            onClick={() => handleSelectSignature("preparedBy", suggestion)}
          >
            {suggestion}
          </div>
        ))}
      </div>
    )}
  </div>
                  
               
  <div className="relative">
    <label htmlFor="checkedBySignature" className="block mb-1 font-medium">
      Checked By:
    </label>
    <textarea
      placeholder="Checked By ..."
      className="w-full p-2 border border-gray-300 rounded-md"
      rows="5"
      id="checkedBySignature"
      value={checkedBySignature}
      onChange={(e) => {
        setCheckedBySignature(e.target.value);
        localStorage.setItem("form_checkedBySignature", e.target.value);
      }}
      onFocus={() => setShowCheckedBySuggestions(true)}
      onBlur={() => {
        // Save to history when field loses focus (only if has content)
        if (checkedBySignature.trim()) {
          saveSignatureToHistory("checkedBy", checkedBySignature.trim());
        }
        // Delay hiding suggestions to allow clicking
        setTimeout(() => setShowCheckedBySuggestions(false), 200);
      }}
    ></textarea>
    
    {/* Suggestions dropdown for Checked By */}
    {showCheckedBySuggestions && checkedBySuggestions.length > 0 && (
      <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
        {checkedBySuggestions.map((suggestion, index) => (
          <div 
            key={index}
            className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
            onMouseDown={(e) => e.preventDefault()} // Prevent blur
            onClick={() => handleSelectSignature("checkedBy", suggestion)}
          >
            {suggestion}
          </div>
        ))}
      </div>
    )}
  </div>
    </div>
                
                <div className="flex space-x-4">
                  <button 
                    className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition"
                    onClick={() => handlePrevStep(1)}
                  >
                    Previous
                  </button>
                  
                  <button 
                    className="px-6 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition"
                    onClick={addWork}
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Floating Button */}
          <div className="fixed right-6 bottom-6 flex flex-col space-y-4">
            <button 
              className="w-12 h-12 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-lg hover:bg-orange-700 group relative"
              onClick={() => {
                [
                  "form_workName",
                  "form_selectedState",
                  "form_selectedDept",
                  "form_selectedSSR",
                  "form_selectedChapter",
                  "form_selectedArea",
                  "form_preparedBySignature",
                  "form_checkedBySignature"
                ].forEach(key => localStorage.removeItem(key));
              
                toast.success('Form cleared for new estimate!');
                
                // Reset local state
                setCurrentStep(1);
                setWorkName("");
                setSelectedState("");
                setSelectedDept("");
                setSelectedSSR("");
                setSelectedChapter("");
                setSelectedArea("General Area");
                setPreparedBySignature("");
                setCheckedBySignature("");
              
                // Trigger Select reset
                setFormResetKey(prev => prev + 1);
              }}
              
            >
              <FontAwesomeIcon icon={faPlus} />
              <span className="absolute right-full mr-3 bg-gray-800 text-white text-sm py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Create New Estimate
              </span>
            </button>
              
                   <button
                    onClick={handleWhatsApp}
                    className="bg-orange-500 text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-colors"
                    title="Share via WhatsApp"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <FaWhatsapp size={20} />
                  </button>
            
                  {/* Contact Modal */}
                  {isContactModalOpen && (
                    <ContactModal 
                      isOpen={isContactModalOpen}
                      onClose={handleCloseModal}
                    />
                  )}
                </div>
          
        </div>
      </div>
    </div>
  );
};

export default EstimateForm;