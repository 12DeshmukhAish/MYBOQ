import React, { useState, useRef, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, MapPin, Calculator, AlertCircle, ChevronLeft, ChevronRight, X, Save, Square, Circle, Type, Minus, MousePointer, Move, RotateCcw, RotateCw, Grid, Eye, Loader, Navigation, Check } from 'lucide-react';
import { API_BASE_URL } from '../config';
import StepperPage from './Stepper';
const LeadChargesManagement = () => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedTool, setSelectedTool] = useState('pointer');
  const [currentPath, setCurrentPath] = useState([]);
  const [drawings, setDrawings] = useState([]);
  const [zoom, setZoom] = useState(100);
  const [showGrid, setShowGrid] = useState(false);
  
  // Lead data state
  const [leadData, setLeadData] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
const [availableMaterials, setAvailableMaterials] = useState([]); // For dropdown
const [workOrderId, setWorkOrderId] = useState(null);
const [reviseId, setReviseId] = useState(null);
const [savingRows, setSavingRows] = useState(new Set());
  const [workName, setWorkName] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [showQueryChart, setShowQueryChart] = useState(false);
  const [editingCell, setEditingCell] = useState(null);
  const [locationMappings, setLocationMappings] = useState(new Map());
const [editingRowId, setEditingRowId] = useState(null);
const [updatingRows, setUpdatingRows] = useState(new Set());

  const jwtToken = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  const currentStep = 3;
  const tools = [
    { id: 'pointer', icon: MousePointer, label: 'Select' },
    { id: 'pen', icon: Edit, label: 'Pen' },
    { id: 'line', icon: Minus, label: 'Line' },
    { id: 'rectangle', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'text', icon: Type, label: 'Text' },
    { id: 'move', icon: Move, label: 'Move' }
  ];

  // Load work name from localStorage
  const loadWorkName = () => {
    const storedWorkName = localStorage.getItem('nameOfWork');
    if (storedWorkName) {
      setWorkName(storedWorkName);
    }
  };
const loadWorkOrderDetails = () => {
  const storedWorkOrderId = localStorage.getItem('workOrderId') || 
                     localStorage.getItem('workorderId') || 
                     localStorage.getItem('workOrderID') || 
                     localStorage.getItem('workorder_id');
  const storedReviseId = localStorage.getItem('reviseId') || 
                  localStorage.getItem('revisionId');
  
  if (storedWorkOrderId) {
    setWorkOrderId(parseInt(storedWorkOrderId));
  }
  if (storedReviseId) {
    setReviseId(parseInt(storedReviseId));
  }
};
const fetchMaterialsForDropdown = async () => {
  if (!jwtToken) {
    console.warn('No JWT token available');
    return [];
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/materials`, {
      headers: {
        "Authorization": `Bearer ${jwtToken}`,
        "Accept": "application/json",
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      const materialsData = await response.json();
      return materialsData.map(material => ({
        id: material.materialId,
        name: material.materialName,
        leadFactor: material.leadFactor || 0,
        leadType: material.leadType || '',
        royalty: material.royalty || '',
        ssrRate: material.masterSsr?.ssrName || 0,
        unit: 'Per Cu.M.' // Default unit
      }));
    } else {
      console.error('Failed to fetch materials:', response.status);
      return [];
    }
  } catch (error) {
    console.error('Error fetching materials:', error);
    return [];
  }
};
  // Get material details by ID
  const getMaterialById = async (materialId) => {
    if (!jwtToken || !materialId) {
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/materials/${materialId}`, {
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Accept": "application/json",
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        const materialData = await response.json();
        return materialData;
      } else {
        console.warn(`Failed to fetch material ${materialId}:`, response.status);
        return null;
      }
    } catch (error) {
      console.error(`Error fetching material ${materialId}:`, error);
      return null;
    }
  };

  // Get lead charges from C1 Lead API
  const getLeadCharges = async (distance, leadType) => {
    if (!jwtToken || !distance || !leadType) {
      return null;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/masterc1lead/getC1LeadByDistAndType?distance=${distance}&leadType=${encodeURIComponent(leadType)}`,
        {
          headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Accept": "application/json"
          }
        }
      );

      if (response.ok) {
        const leadChargesData = await response.json();
        return Array.isArray(leadChargesData) && leadChargesData.length > 0 ? leadChargesData[0] : null;
      } else {
        console.warn(`Failed to fetch lead charges for distance ${distance} and type ${leadType}:`, response.status);
        return null;
      }
    } catch (error) {
      console.error(`Error fetching lead charges:`, error);
      return null;
    }
  };

  // Get materials from consumption data
  const getMaterialsFromConsumption = async () => {
    if (!jwtToken) {
      console.warn('No JWT token available');
      return [];
    }

    try {
      console.log('Loading materials from consumptionMaterialsCache...');
      
      const storedConsumptionMaterials = localStorage.getItem("consumptionMaterialsCache");
      if (!storedConsumptionMaterials) {
        console.log('No consumption materials cache found');
        return [];
      }

      const consumptionMaterialsCache = JSON.parse(storedConsumptionMaterials);
      console.log(`Found consumption materials cache with ${Object.keys(consumptionMaterialsCache).length} items`);

      const materialsWithDetails = [];
      const materialsMap = new Map();

      for (const [itemNo, itemData] of Object.entries(consumptionMaterialsCache)) {
        try {
          if (itemData.consumptionMaterials && Array.isArray(itemData.consumptionMaterials)) {
            console.log(`Processing ${itemData.consumptionMaterials.length} consumption materials for item ${itemNo}`);
            
            for (const consumption of itemData.consumptionMaterials) {
              try {
                if (consumption.fkMaterialId && consumption.fkMaterialId > 0) {
                  
                  if (!materialsMap.has(consumption.fkMaterialId)) {
                    const materialDetails = await getMaterialById(consumption.fkMaterialId);
                    
                    let ssrRate = 0;
                    if (consumption.fkDetailedItemId) {
                      ssrRate = await getSSRRateByDetailedItemId(consumption.fkDetailedItemId);
                    }
                    
                    if (materialDetails) {
                      const materialInfo = {
                        id: consumption.fkMaterialId,
                        name: materialDetails.materialName || consumption.materialName,
                        unit: consumption.materialUnit || materialDetails.unit || 'Unit',
                        leadFactor: materialDetails.leadFactor || 0,
                        leadType: materialDetails.leadType || '',
                        royalty: materialDetails.royalty || '',
                        constant: consumption.constant || 0,
                        consumptionMaterialId: consumption.consumptionMaterialId,
                        fkDetailedItemId: consumption.fkDetailedItemId || null,
                        ssrRate: ssrRate || 0,
                        sourceItemNo: itemNo
                      };
                      
                      materialsMap.set(consumption.fkMaterialId, materialInfo);
                      materialsWithDetails.push(materialInfo);
                    } else {
                      const fallbackMaterialInfo = {
                        id: consumption.fkMaterialId,
                        name: consumption.materialName || `Material ${consumption.fkMaterialId}`,
                        unit: consumption.materialUnit || 'Unit',
                        leadFactor: 0,
                        leadType: '',
                        royalty: '',
                        constant: consumption.constant || 0,
                        consumptionMaterialId: consumption.consumptionMaterialId,
                        fkDetailedItemId: consumption.fkDetailedItemId || null,
                        ssrRate: ssrRate || 0,
                        sourceItemNo: itemNo
                      };
                      
                      materialsMap.set(consumption.fkMaterialId, fallbackMaterialInfo);
                      materialsWithDetails.push(fallbackMaterialInfo);
                    }
                  }
                }
              } catch (error) {
                console.warn(`Error processing consumption material ${consumption.consumptionMaterialId} for item ${itemNo}:`, error);
              }
            }
          } else {
            console.warn(`Item ${itemNo} does not have valid consumptionMaterials array`);
          }
        } catch (error) {
          console.warn(`Error processing item ${itemNo}:`, error);
        }
      }

      console.log(`Successfully processed ${materialsWithDetails.length} unique materials from consumption cache`);
      return materialsWithDetails;

    } catch (error) {
      console.error('Error getting materials from consumption cache:', error);
      return [];
    }
  };

  const getSSRRateByDetailedItemId = async (detailedItemId) => {
    if (!jwtToken || !detailedItemId) {
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/master/detailedItems/${detailedItemId}`, {
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Accept": "application/json",
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        const detailedItemData = await response.json();
        return detailedItemData.completedRate || 0;
      } else {
        console.warn(`Failed to fetch detailed item ${detailedItemId}:`, response.status);
        return null;
      }
    } catch (error) {
      console.error(`Error fetching detailed item ${detailedItemId}:`, error);
      return null;
    }
  };
  const fetchSavedLeadData = async () => {
  if (!jwtToken || !workOrderId || !reviseId) {
    console.warn('Missing JWT token, workOrderId, or reviseId');
    return [];
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/txn-leads/${workOrderId}/${reviseId}`,
      {
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Accept": "application/json"
        }
      }
    );

    if (response.ok) {
      const savedLeadData = await response.json();
      console.log(`Fetched ${savedLeadData.length} saved lead records from API`);
      return savedLeadData;
    } else {
      console.warn('Failed to fetch saved lead data:', response.status);
      return [];
    }
  } catch (error) {
    console.error('Error fetching saved lead data:', error);
    return [];
  }
};

const saveLeadData = async (leadItem) => {
  if (!jwtToken) {
    console.warn('No JWT token available');
    return { success: false, error: 'No authentication token' };
  }

  try {
    // Validate required fields
    if (!leadItem.materialName || !leadItem.source || !leadItem.leadInKm) {
      return { success: false, error: 'Missing required fields: Material Name, Source, and Lead in KM are required' };
    }

    const payload = {
      // Don't include id - let backend assign it, but include srNo
      srNo: parseInt(leadItem.srNo) || 0,
      materialName: String(leadItem.materialName).trim(),
      location: String(leadItem.source).trim(),
      leadInKm: parseFloat(leadItem.leadInKm) || 0,
      leadCharges: parseFloat(leadItem.leadCharges) || 0,
      ssrRate: parseFloat(leadItem.ssrRate) || 0,
      currentRate: parseFloat(leadItem.currentRate) || 0,
      diffInRate: parseFloat(leadItem.diffInRate) || 0,
      unit: String(leadItem.rateUnit || 'Per Cu.M.'),
      remark: leadItem.remarks ? String(leadItem.remarks).trim() : null,
      fkWorkorderId: workOrderId || 0,
      fkReviseId: reviseId || 0
    };

    console.log('Saving lead data payload:', payload);

    const response = await fetch(`${API_BASE_URL}/api/txn-leads`, {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${jwtToken}`,
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const responseText = await response.text();
    console.log('Save response:', response.status, responseText);

    if (response.ok) {
      let responseData = null;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.log('Response is not JSON, treating as success');
      }
      
      return { 
        success: true, 
        data: responseData,
        apiId: responseData?.id || null 
      };
    } else {
      let errorMessage = 'Failed to save lead data';
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status}`;
      }
      
      console.error('Failed to save lead data:', response.status, errorMessage);
      return { success: false, error: errorMessage };
    }
  } catch (error) {
    console.error('Error saving lead data:', error);
    return { 
      success: false, 
      error: error.message.includes('fetch') ? 'Network connection error. Please check your internet connection.' : error.message 
    };
  }
};
// Delete lead data from API
const deleteLeadData = async (leadId) => {
  if (!jwtToken || !leadId) {
    return { success: false, error: 'Missing authentication or lead ID' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/txn-leads/${leadId}`, {
      method: 'DELETE',
      headers: {
        "Authorization": `Bearer ${jwtToken}`,
        "Accept": "application/json"
      }
    });

    if (response.ok) {
      return { success: true };
    } else {
      const errorText = await response.text();
      console.error('Failed to delete lead data:', response.status, errorText);
      return { success: false, error: `Delete failed: ${response.status}` };
    }
  } catch (error) {
    console.error('Error deleting lead data:', error);
    return { 
      success: false, 
      error: error.message.includes('fetch') ? 'Network connection error' : error.message 
    };
  }
};
const updateLeadData = async (leadItem) => {
  if (!jwtToken || !leadItem.apiId) {
    return { success: false, error: 'No authentication token or API ID' };
  }

  try {
    // Validate required fields
    if (!leadItem.materialName || !leadItem.source || !leadItem.leadInKm) {
      return { success: false, error: 'Missing required fields: Material Name, Source, and Lead in KM are required' };
    }

    const payload = {
      id: leadItem.apiId,
      srNo: parseInt(leadItem.srNo) || 0,
      materialName: String(leadItem.materialName).trim(),
      location: String(leadItem.source).trim(),
      leadInKm: parseFloat(leadItem.leadInKm) || 0,
      leadCharges: parseFloat(leadItem.leadCharges) || 0,
      ssrRate: parseFloat(leadItem.ssrRate) || 0,
      currentRate: parseFloat(leadItem.currentRate) || 0,
      diffInRate: parseFloat(leadItem.diffInRate) || 0,
      unit: String(leadItem.rateUnit || 'Per Cu.M.'),
      remark: leadItem.remarks ? String(leadItem.remarks).trim() : null,
      fkWorkorderId: workOrderId || 0,
      fkReviseId: reviseId || 0
    };

    console.log('Updating lead data payload:', payload);

    const response = await fetch(`${API_BASE_URL}/api/txn-leads/${leadItem.apiId}`, {
      method: 'PUT',
      headers: {
        "Authorization": `Bearer ${jwtToken}`,
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const responseText = await response.text();
    console.log('Update response:', response.status, responseText);

    if (response.ok) {
      let responseData = null;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.log('Response is not JSON, treating as success');
      }
      
      return { 
        success: true, 
        data: responseData
      };
    } else {
      let errorMessage = 'Failed to update lead data';
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status}`;
      }
      
      console.error('Failed to update lead data:', response.status, errorMessage);
      return { success: false, error: errorMessage };
    }
  } catch (error) {
    console.error('Error updating lead data:', error);
    return { 
      success: false, 
      error: error.message.includes('fetch') ? 'Network connection error. Please check your internet connection.' : error.message 
    };
  }
};

// Enable edit mode for a saved row
const enableEditMode = (id) => {
  setEditingRowId(id);
  addNotification('Edit mode enabled. Make your changes and save.', 'info');
};

// Save updated row data
const saveUpdatedRow = async (id) => {
  const item = leadData.find(row => row.id === id);
  if (!item || !item.apiId) {
    addNotification('Cannot update: Row not found or not saved yet', 'error');
    return;
  }

  // Check if all required fields are filled
  if (!item.materialName || !item.source || !item.leadInKm || item.leadInKm <= 0) {
    addNotification('Please fill all required fields: Material Name, Source, and Lead in KM', 'warning');
    return;
  }

  setUpdatingRows(prev => new Set(prev).add(id));
  
  try {
    const result = await updateLeadData(item);
    
    if (result.success) {
      // Update the item status and exit edit mode
      setLeadData(prev => prev.map(row => 
        row.id === id 
          ? { ...row, isSaved: true, isEdited: true }
          : row
      ));
      setEditingRowId(null);
      addNotification('Lead data updated successfully', 'success');
      
      // Regenerate query chart after update
      setTimeout(() => generateQueryChart(), 200);
    } else {
      addNotification(result.error || 'Failed to update lead data', 'error');
    }
  } catch (error) {
    addNotification('Network error while updating', 'error');
    console.error('Update error:', error);
  } finally {
    setUpdatingRows(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  }
};

// Cancel edit mode
const cancelEdit = (id) => {
  setEditingRowId(null);
  // Reload the original data (you might want to store original values)
  addNotification('Edit cancelled', 'info');
};
const saveIndividualRow = async (id) => {
  const item = leadData.find(row => row.id === id);
  if (!item) {
    addNotification('Row not found', 'error');
    return;
  }

  // Check if all required fields are filled
  if (!item.materialName || !item.source || !item.leadInKm || item.leadInKm <= 0) {
    addNotification('Please fill all required fields: Material Name, Source, and Lead in KM', 'warning');
    return;
  }

  setSavingRows(prev => new Set(prev).add(id));
  
  try {
    const result = await saveLeadData(item);
    
    if (result.success) {
      // Update the item with API ID and saved status
      setLeadData(prev => prev.map(row => 
        row.id === id 
          ? { ...row, isSaved: true, apiId: result.apiId }
          : row
      ));
      addNotification('Lead data saved successfully', 'success');
    } else {
      addNotification(result.error || 'Failed to save lead data', 'error');
    }
  } catch (error) {
    addNotification('Network error while saving', 'error');
    console.error('Save error:', error);
  } finally {
    setSavingRows(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  }
};

  // Create location mappings based on lead data
  const createLocationMappings = (data) => {
    const mappings = new Map();
    
    data.forEach(item => {
      if (item.source && item.source.trim() !== '') {
        const source = item.source.trim().toUpperCase();
        if (!mappings.has(source)) {
          mappings.set(source, []);
        }
        mappings.get(source).push(item);
      }
    });
    
    setLocationMappings(mappings);
  };

  // Load data
 const loadData = async () => {
  setLoading(true);
  setError(null);

  try {
    console.log('Loading lead charges data...');
    
    loadWorkName();
    loadWorkOrderDetails();
    
    // Wait for workOrderId and reviseId to be loaded
    const storedWorkOrderId = localStorage.getItem('workOrderId') || 
                       localStorage.getItem('workorderId') || 
                       localStorage.getItem('workOrderID') || 
                       localStorage.getItem('workorder_id');
    const storedReviseId = localStorage.getItem('reviseId') || 
                    localStorage.getItem('revisionId');
    
    const workOrderIdValue = storedWorkOrderId ? parseInt(storedWorkOrderId) : null;
    const reviseIdValue = storedReviseId ? parseInt(storedReviseId) : null;
    
    // Fetch saved lead data from API
    let savedLeadData = [];
    if (workOrderIdValue && reviseIdValue) {
      setWorkOrderId(workOrderIdValue);
      setReviseId(reviseIdValue);
      
      // Fetch saved data using the workOrderId and reviseId
      const response = await fetch(
        `${API_BASE_URL}/api/txn-leads/${workOrderIdValue}/${reviseIdValue}`,
        {
          headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Accept": "application/json"
          }
        }
      );

      if (response.ok) {
        savedLeadData = await response.json();
        console.log(`Fetched ${savedLeadData.length} saved lead records from API`);
      }
    }
    
    const materialsFromConsumption = await getMaterialsFromConsumption();
    setMaterials(materialsFromConsumption);

    // Create a map of saved data by material name for quick lookup
    const savedDataMap = new Map();
    savedLeadData.forEach(savedItem => {
      savedDataMap.set(savedItem.materialName, savedItem);
    });

    let leadEntries = [];
    let nextId = 1;

    // First, add all saved records
    savedLeadData.forEach((savedItem, index) => {
      const matchingMaterial = materialsFromConsumption.find(mat => 
        mat.name === savedItem.materialName
      );

      leadEntries.push({
        id: nextId++,
        srNo: savedItem.srNo || (index + 1),
        materialId: matchingMaterial?.id || null,
        materialName: savedItem.materialName,
        leadFactor: matchingMaterial?.leadFactor || 0,
        leadType: matchingMaterial?.leadType || '',
        source: savedItem.location || '',
        leadInKm: savedItem.leadInKm || 0,
        leadCharges: savedItem.leadCharges || 0,
        leadCost: savedItem.leadCharges && matchingMaterial?.leadFactor 
          ? savedItem.leadCharges / matchingMaterial.leadFactor 
          : 0,
        ssrRate: savedItem.ssrRate || (matchingMaterial?.ssrRate || 0),
        currentRate: savedItem.currentRate || 0,
        diffInRate: savedItem.diffInRate || 0,
        rateUnit: savedItem.unit || (matchingMaterial?.unit || 'Per Cu.M.'),
        remarks: savedItem.remark || '',
        royalty: matchingMaterial?.royalty || '',
        constant: matchingMaterial?.constant || 0,
        fkDetailedItemId: matchingMaterial?.fkDetailedItemId || null,
        isNewRow: false,
        isSaved: true,
        apiId: savedItem.id // Store the API ID for future updates
      });
    });

    // Then, add materials from consumption that are not already saved
    materialsFromConsumption.forEach((material, index) => {
      if (!savedDataMap.has(material.name)) {
        leadEntries.push({
          id: nextId++,
          srNo: leadEntries.length + 1,
          materialId: material.id,
          materialName: material.name,
          leadFactor: material.leadFactor,
          leadType: material.leadType,
          source: '',
          leadInKm: 0,
          leadCharges: 0,
          leadCost: 0,
          ssrRate: material.ssrRate || 0,
          currentRate: 0,
          diffInRate: material.ssrRate || 0,
          rateUnit: material.unit || 'Per Cu.M.',
          remarks: '',
          royalty: material.royalty,
          constant: material.constant,
          fkDetailedItemId: material.fkDetailedItemId,
          isNewRow: false,
          isSaved: false
        });
      }
    });

    setLeadData(leadEntries);
    createLocationMappings(leadEntries);
    console.log(`Created ${leadEntries.length} lead entries (${savedLeadData.length} from API, ${leadEntries.length - savedLeadData.length} from consumption cache)`);

  } catch (error) {
    console.error('Error loading data:', error);
    setError('Failed to load lead charges data');
  } finally {
    setLoading(false);
  }
};

  // Calculate lead charges when distance changes
  const calculateLeadCharges = async (materialId, distance, leadType) => {
    if (!distance || distance <= 0 || !leadType) {
      return 0;
    }

    try {
      const leadChargesData = await getLeadCharges(distance, leadType);
      if (leadChargesData && leadChargesData.cost) {
        return leadChargesData.cost;
      }
      return 0;
    } catch (error) {
      console.error('Error calculating lead charges:', error);
      return 0;
    }
  };

  // Add new row
  const addNewRow = async () => {
  // Fetch materials for dropdown when adding new row
  const dropdownMaterials = await fetchMaterialsForDropdown();
  setAvailableMaterials(dropdownMaterials);

  const newId = Math.max(...leadData.map(item => item.id), 0) + 1;
  const newRow = {
    id: newId,
    srNo: leadData.length + 1,
    materialId: null,
    materialName: '',
    leadFactor: 0,
    leadType: '',
    source: '',
    leadInKm: 0,
    leadCharges: 0,
    ssrRate: 0,
    currentRate: 0,
    diffInRate: 0,
    rateUnit: 'Per Cu.M.',
    remarks: '',
    royalty: '',
    constant: 0,
    fkDetailedItemId: null,
    isNewRow: true // Flag to identify new rows
  };
  
  setLeadData(prev => [...prev, newRow]);
  addNotification('New row added successfully', 'success');
};
  // Delete row
 const deleteRow = async (id) => {
  const itemToDelete = leadData.find(item => item.id === id);
  
  // If it's a saved item (has API ID), delete from API first
  if (itemToDelete && itemToDelete.apiId) {
    const result = await deleteLeadData(itemToDelete.apiId);
    if (!result.success) {
      addNotification(result.error || 'Failed to delete from server', 'error');
      return;
    }
  }

  setLeadData(prev => {
    const filtered = prev.filter(item => item.id !== id);
    const updated = filtered.map((item, index) => ({
      ...item,
      srNo: index + 1
    }));
    createLocationMappings(updated);
    return updated;
  });
  addNotification('Row deleted successfully', 'success');
};
  // Auto-generate query chart// Auto-generate query chart with star pattern
const generateQueryChart = () => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Set canvas size
  canvas.width = 1000;
  canvas.height = 600;

  // Center point (project site) - Rectangle instead of circle
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const rectWidth = 140;  // Increased width to accommodate text
  const rectHeight = 40;  // Increased height to accommodate two lines of text

  // Draw center rectangle (project site)
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(centerX - rectWidth/2, centerY - rectHeight/2, rectWidth, rectHeight);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2;
  ctx.strokeRect(centerX - rectWidth/2, centerY - rectHeight/2, rectWidth, rectHeight);

  // Label for center - INSIDE the rectangle
  ctx.fillStyle = '#ffffff';  // White text for better visibility on red background
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('PROJECT SITE', centerX, centerY - 8);  // Upper line
  ctx.font = '10px Arial';
  ctx.fillText(workName || 'Main Site', centerX, centerY + 8);  // Lower line

  // Draw materials in star pattern
  const materialsWithLocation = leadData.filter(item => item.source && item.materialName);
  
  materialsWithLocation.forEach((material, index) => {
    let angle;
    
    // Star pattern: alternating between 0°, 180°, 90°, 270°, 45°, 225°, 135°, 315°
    const starAngles = [0, 180, 90, 270, 45, 225, 135, 315]; // in degrees
    
    if (index < starAngles.length) {
      // Convert to radians and adjust for proper direction
      angle = (starAngles[index] * Math.PI) / 180;
    } else {
      // For additional materials beyond 8, distribute evenly
      const remainingIndex = index - starAngles.length;
      const remainingCount = materialsWithLocation.length - starAngles.length;
      angle = (remainingIndex * (2 * Math.PI)) / remainingCount;
    }
    
    const distance = parseFloat(material.leadInKm) || 0;
    const maxDistance = Math.max(...leadData.map(item => parseFloat(item.leadInKm) || 0));
    
    // Calculate position based on distance and angle
    const baseRadius = 120; // Minimum radius
    const maxRadius = 250; // Maximum radius
    const radius = baseRadius + (distance / Math.max(maxDistance, 1)) * (maxRadius - baseRadius);
    
    // Calculate material position
    const materialX = centerX + Math.cos(angle) * radius;
    const materialY = centerY - Math.sin(angle) * radius; // Subtract for proper direction

    // Calculate arrow start point from rectangle border
    const rectHalfWidth = rectWidth / 2;
    const rectHalfHeight = rectHeight / 2;
    
    // Find intersection point on rectangle border
    let startX, startY;
    
    // Calculate which side of rectangle the arrow should start from
    const absAngleCos = Math.abs(Math.cos(angle));
    const absAngleSin = Math.abs(Math.sin(angle));
    
    if (absAngleCos * rectHalfHeight > absAngleSin * rectHalfWidth) {
      // Arrow hits left or right side
      if (Math.cos(angle) > 0) {
        // Right side
        startX = centerX + rectHalfWidth;
        startY = centerY - Math.tan(angle) * rectHalfWidth;
      } else {
        // Left side
        startX = centerX - rectHalfWidth;
        startY = centerY + Math.tan(angle) * rectHalfWidth;
      }
    } else {
      // Arrow hits top or bottom side
      if (Math.sin(angle) > 0) {
        // Top side
        startX = centerX + rectHalfHeight / Math.tan(angle);
        startY = centerY - rectHalfHeight;
      } else {
        // Bottom side
        startX = centerX - rectHalfHeight / Math.tan(angle);
        startY = centerY + rectHalfHeight;
      }
    }

    // Draw arrow from rectangle border to material location
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(materialX, materialY);
    ctx.stroke();

    // Draw proper arrowhead
    const arrowLength = 12;
    const arrowAngle = Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(materialX, materialY);
    // First arrowhead line
    ctx.lineTo(
      materialX - arrowLength * Math.cos(angle - arrowAngle),
      materialY + arrowLength * Math.sin(angle - arrowAngle)
    );
    ctx.moveTo(materialX, materialY);
    // Second arrowhead line
    ctx.lineTo(
      materialX - arrowLength * Math.cos(angle + arrowAngle),
      materialY + arrowLength * Math.sin(angle + arrowAngle)
    );
    ctx.stroke();

    // Draw location point
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(materialX, materialY, 6, 0, 2 * Math.PI);
    ctx.fill();

    // Distance label - positioned above the arrow (upper side)
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    
    // Calculate position for distance label (60% along the arrow from start)
    const distanceLabelRadius = 0.6;
    const distanceLabelX = startX + (materialX - startX) * distanceLabelRadius;
    const distanceLabelY = startY + (materialY - startY) * distanceLabelRadius;
    
    // Offset the label slightly perpendicular to the arrow for better visibility
    const perpAngle = angle + Math.PI / 2;
    const offsetDistance = 15;
    const finalDistanceLabelX = distanceLabelX + Math.cos(perpAngle) * offsetDistance;
    const finalDistanceLabelY = distanceLabelY - Math.sin(perpAngle) * offsetDistance;
    
    ctx.fillText(`${distance.toFixed(1)} KM`, finalDistanceLabelX, finalDistanceLabelY);

    // Material name and source location - positioned at the end point
    ctx.font = 'bold 11px Arial';
    ctx.fillStyle = '#059669';
    
    // Calculate label position relative to material point
    const labelOffset = 25;
    let labelX = materialX;
    let labelY = materialY;
    
    // Adjust label position based on angle to avoid overlapping with point
    if (Math.cos(angle) > 0) { // Right side
      labelX += labelOffset;
      ctx.textAlign = 'left';
    } else { // Left side
      labelX -= labelOffset;
      ctx.textAlign = 'right';
    }
    
    if (Math.sin(angle) > 0) { // Upper side
      labelY -= labelOffset;
    } else { // Lower side
      labelY += labelOffset;
    }
    
    // Material name
    const displayName = material.materialName.length > 15 
      ? material.materialName.substring(0, 15) + '...'
      : material.materialName;
    
    ctx.fillText(displayName, labelX, labelY);
    
    // Source location below material name
    ctx.font = '10px Arial';
    ctx.fillStyle = '#6b7280';
    ctx.fillText(material.source, labelX, labelY + 12);
  });

  // Updated Legend
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('Legend:', 20, 30);
  
  ctx.font = '11px Arial';
  
  // Project site rectangle
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(25, 45, 12, 8);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 1;
  ctx.strokeRect(25, 45, 12, 8);
  ctx.fillStyle = '#374151';
  ctx.fillText('Project Site', 45, 52);

  // Material source point
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(31, 70, 4, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#374151';
  ctx.fillText('Material Source', 45, 75);

  // Distance and location info
  ctx.fillStyle = '#374151';
  ctx.fillText('Distance (KM) & Location', 45, 95);
};
  // Canvas drawing functionality
  const startDrawing = (e) => {
    if (selectedTool === 'pointer') return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setCurrentPath([{ x, y }]);
  };

  const draw = (e) => {
    if (!isDrawing || selectedTool === 'pointer') return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setCurrentPath(prev => [...prev, { x, y }]);
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawings.forEach(drawing => {
      drawPath(ctx, drawing);
    });
    
    drawPath(ctx, { tool: selectedTool, path: [...currentPath, { x, y }] });
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    
    setIsDrawing(false);
    if (currentPath.length > 0) {
      setDrawings(prev => [...prev, { tool: selectedTool, path: currentPath }]);
    }
    setCurrentPath([]);
  };

  const drawPath = (ctx, drawing) => {
    if (!drawing.path || drawing.path.length === 0) return;
    
    ctx.beginPath();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    
    if (drawing.tool === 'pen' || drawing.tool === 'line') {
      ctx.moveTo(drawing.path[0].x, drawing.path[0].y);
      drawing.path.forEach(point => {
        ctx.lineTo(point.x, point.y);
      });
    } else if (drawing.tool === 'rectangle') {
      const start = drawing.path[0];
      const end = drawing.path[drawing.path.length - 1];
      ctx.rect(start.x, start.y, end.x - start.x, end.y - start.y);
    } else if (drawing.tool === 'circle') {
      const start = drawing.path[0];
      const end = drawing.path[drawing.path.length - 1];
      const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
      ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
    }
    
    ctx.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawings([]);
    generateQueryChart(); // Regenerate the auto chart
  };

  const addNotification = (message, type = 'info') => {
  const id = Date.now();
  const notificationTypes = {
    success: { bg: 'bg-green-500', icon: '✓' },
    error: { bg: 'bg-red-500', icon: '✗' },
    warning: { bg: 'bg-yellow-500', icon: '⚠' },
    info: { bg: 'bg-blue-500', icon: 'ℹ' }
  };
  
  const config = notificationTypes[type] || notificationTypes.info;
  
  setNotifications(prev => [...prev, { 
    id, 
    message, 
    type, 
    bgColor: config.bg,
    icon: config.icon
  }]);
  
  setTimeout(() => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, 4000);
};

 const handleCellEdit = async (id, field, value) => {
  const updatedData = [];
  
  for (const item of leadData) {
    if (item.id === id) {
      const updatedItem = { ...item, [field]: value };
      
      // Calculate lead cost using formula: leadCharges / leadFactor
      if (field === 'leadInKm' && value > 0 && item.leadType) {
        try {
          const leadCharges = await calculateLeadCharges(item.materialId, parseFloat(value), item.leadType);
          updatedItem.leadCharges = leadCharges;
          
          // Calculate lead cost: leadCharges / leadFactor
          if (item.leadFactor && item.leadFactor > 0) {
            updatedItem.leadCost = leadCharges / item.leadFactor;
          } else {
            updatedItem.leadCost = 0;
          }
        } catch (error) {
          console.error('Error calculating lead charges:', error);
          updatedItem.leadCharges = 0;
          updatedItem.leadCost = 0;
        }
      }
      
      // Modified rate calculation logic
      if (field === 'currentRate') {
        const currentRateValue = parseFloat(value) || 0;
        const ssrRateValue = parseFloat(item.ssrRate) || 0;
        
        // Always calculate difference = SSR Rate - Current Rate
        updatedItem.diffInRate = ssrRateValue - currentRateValue;
      }
      
      if (field === 'ssrRate') {
        const ssrRateValue = parseFloat(value) || 0;
        const currentRateValue = parseFloat(item.currentRate) || 0;
        
        // Always calculate difference = SSR Rate - Current Rate
        updatedItem.diffInRate = ssrRateValue - currentRateValue;
      }
      
      if (field === 'materialName' && item.isNewRow) {
        // Only allow editing material name for new rows
        const existingMaterial = leadData.find(existing => 
          existing.id !== id && existing.materialName === value
        );
        
        if (existingMaterial) {
          addNotification('This material is already added to the table', 'error');
          return;
        }

        const selectedMaterial = availableMaterials.find(mat => mat.name === value);
        if (selectedMaterial) {
          updatedItem.materialId = selectedMaterial.id;
          updatedItem.leadFactor = selectedMaterial.leadFactor;
          updatedItem.leadType = selectedMaterial.leadType;
          updatedItem.rateUnit = selectedMaterial.unit;
          updatedItem.royalty = selectedMaterial.royalty;
          updatedItem.ssrRate = selectedMaterial.ssrRate || 0;
          
          // Set current rate to 0 initially and difference rate to SSR rate
          updatedItem.currentRate = 0;
          updatedItem.diffInRate = selectedMaterial.ssrRate || 0;
          
          if (item.leadInKm > 0) {
            try {
              const leadCharges = await calculateLeadCharges(selectedMaterial.id, item.leadInKm, selectedMaterial.leadType);
              updatedItem.leadCharges = leadCharges;
              
              if (selectedMaterial.leadFactor && selectedMaterial.leadFactor > 0) {
                updatedItem.leadCost = leadCharges / selectedMaterial.leadFactor;
              } else {
                updatedItem.leadCost = 0;
              }
            } catch (error) {
              console.error('Error calculating lead charges:', error);
              updatedItem.leadCharges = 0;
              updatedItem.leadCost = 0;
            }
          }
        }
      }
      
      // Mark as unsaved if it was previously saved (unless it's in edit mode)
      if (updatedItem.isSaved && editingRowId !== id) {
        updatedItem.isSaved = false;
      }
      
      updatedData.push(updatedItem);
    } else {
      updatedData.push(item);
    }
  }
  
  setLeadData(updatedData);
  createLocationMappings(updatedData);
  setEditingCell(null);
  
  // Auto-update query chart when source or lead distance changes
  if (field === 'source' || field === 'leadInKm') {
    setTimeout(() => generateQueryChart(), 300);
  }
};

  const handleSelectChange = (id, field, value) => {
    setTimeout(() => {
      handleCellEdit(id, field, value);
    }, 0);
  };

  // Filter data based on search term
  const filteredData = leadData.filter(item =>
    (item.materialName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.source || '').toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const currentData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );
const renderEditableCell = (item, field, value, type = 'text') => {
  const isEditing = editingCell?.id === item.id && editingCell?.field === field;
  const isInEditMode = editingRowId === item.id;
  
  // Check if field should be editable
  const isReadOnly = ((field === 'materialName' && !item.isNewRow) || 
                      field === 'leadCost' || 
                      field === 'diffInRate') && 
                     !isInEditMode;
  
  // For saved rows not in edit mode, make all fields read-only except for new rows
  const isFieldReadOnly = item.isSaved && !isInEditMode && !item.isNewRow;
  
  if (isEditing && !isReadOnly && !isFieldReadOnly) {
    if (field === 'materialName') {
      return (
        <select
          defaultValue={value}
          autoFocus
          onBlur={(e) => handleSelectChange(item.id, field, e.target.value)}
          onChange={(e) => handleSelectChange(item.id, field, e.target.value)}
          className="w-full px-2 py-1 border border-blue-500 rounded focus:outline-none text-sm"
        >
          <option value="">Select Material</option>
          {availableMaterials.map((material, index) => (
            <option key={index} value={material.name} title={material.name}>
              {material.name.length > 25 ? material.name.substring(0, 25) + '...' : material.name}
            </option>
          ))}
        </select>
      );
    } else {
      return (
        <input
          type={type}
          step={type === 'number' ? '0.01' : undefined}
          defaultValue={field === 'currentRate' && value === 0 ? '' : value}
          placeholder={field === 'currentRate' ? 'Enter rate' : ''}
          autoFocus
          onBlur={(e) => handleCellEdit(item.id, field, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleCellEdit(item.id, field, e.target.value);
            }
            if (e.key === 'Escape') {
              setEditingCell(null);
            }
          }}
          className={`w-full px-2 py-1 border border-blue-500 rounded focus:outline-none text-sm ${
            field === 'ssrRate' || field === 'currentRate' ? 'text-right' : ''
          }`}
        />
      );
    }
  }
  
  // Render read-only fields
  if (isReadOnly || isFieldReadOnly) {
    let displayValue = value;
    if (field === 'leadCost' && value) displayValue = `₹${value.toFixed(1)}`;
    
    const bgClass = item.isSaved && !isInEditMode ? 'bg-gray-50' : 
                   field === 'leadCost' ? 'bg-green-50' : 'bg-gray-100';
    
    return (
      <input
        type="text"
        value={displayValue || ''}
        readOnly
        className={`w-full px-2 py-1 border border-gray-300 rounded cursor-not-allowed text-sm ${bgClass} ${
          field === 'leadCost' ? 'font-semibold text-green-700' : 'text-gray-600'
        } ${field === 'diffInRate' ? 'text-right' : ''}`}
        title={value || ''}
      />
    );
  }
  
  // For currentRate field, show empty input when value is 0
  const displayValue = field === 'currentRate' && value === 0 ? '' : (value || '');
  const placeholder = field === 'currentRate' && value === 0 ? 'Enter rate' : '';
  
  return (
    <input
      type={type}
      step={type === 'number' ? '0.01' : undefined}
      value={displayValue}
      placeholder={placeholder}
      onChange={(e) => handleCellEdit(item.id, field, e.target.value)}
      onFocus={() => setEditingCell({ id: item.id, field })}
      className={`w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500 bg-white text-sm ${
        field === 'ssrRate' || field === 'currentRate' ? 'text-right' : ''
      }`}
      title={value || ''}
    />
  );
};

  // Update query chart when lead data changes
useEffect(() => {
  if (canvasRef.current && leadData.length > 0) {
    setTimeout(() => generateQueryChart(), 100);
  }
}, [leadData, locationMappings]);

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader className="animate-spin h-8 w-8 text-blue-600" />
          <span className="text-lg text-gray-700">Loading lead charges data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-center gap-3 text-red-700">
            <AlertCircle size={24} />
            <span className="font-medium">Error loading data</span>
          </div>
          <p className="text-red-600 mt-2">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
       <div className="mb-6 mt-2 p-4 border border-gray-300 rounded bg-white shadow-md">
            <StepperPage 
              currentStep={currentStep}
              onStepClick={(stepId) => {
                console.log('Step clicked:', stepId);
                // Handle step navigation if needed
              }}
            />
          </div>
      <div className="p-6">
        {/* Work Name Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
  <div className="flex items-center justify-between">
    <div>
      <h2 className="text-lg font-semibold text-gray-800">Name of Work:-</h2>
      <p className="text-gray-600 mt-1">{workName}</p>
      <h3 className="text-md font-semibold text-gray-800 mt-2">Lead Charges</h3>
    </div>
    <div className="flex items-center gap-2">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
        <input
          type="text"
          placeholder="Search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <button
        onClick={addNewRow}
        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
      >
        <Plus size={16} />
        Add New Material
      </button>
    </div>
  </div>
</div>
       

        {/* Lead Charges Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
          <thead className="bg-gray-50">
  <tr>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-16">
      Sr No.
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-52">
      Name of Material
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-28">
      Lead Type
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-36">
      Source of Material
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-24">
      Lead KM
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-28">
      Lead Cost
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-28">
      SSR Rate
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-28">
      Current Rate
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-28">
      Diff in Rates
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-24">
      Unit
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-r w-32">
      Remarks
    </th>
    <th className="px-3 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider w-24">
     
    </th>
  </tr>
</thead>
<tbody className="bg-white divide-y divide-gray-200">
  {currentData.map((item) => (
    <tr key={item.id} className={`hover:bg-gray-50 ${item.isSaved ? 'bg-green-50' : ''}`}>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-16">
        {item.srNo}
      </td>
      <td className="px-3 py-3 text-sm font-medium text-gray-900 border-r w-52">
        {item.isNewRow ? (
          renderEditableCell(item, 'materialName', item.materialName)
        ) : (
          <div className="truncate" title={item.materialName || "Material from cache - not editable"}>
            <input
              type="text"
              value={item.materialName || ''}
              readOnly
              className="w-full px-2 py-1 border border-gray-300 rounded bg-gray-100 cursor-not-allowed text-gray-700 text-sm truncate"
            />
          </div>
        )}
      </td>
      <td className="px-3 py-3 text-sm text-gray-600 border-r w-28">
        <div className="truncate" title={item.leadType || "Auto-filled"}>
          <input
            type="text"
            value={item.leadType || ''}
            readOnly
            className="w-full px-2 py-1 border border-gray-300 rounded bg-gray-100 cursor-not-allowed text-sm truncate"
            placeholder="Auto"
          />
        </div>
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-36">
        {renderEditableCell(item, 'source', item.source)}
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-24">
        {renderEditableCell(item, 'leadInKm', item.leadInKm, 'number')}
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r font-medium w-28">
        <input
          type="text"
          value={item.leadCost ? `₹${item.leadCost.toFixed(1)}` : '₹0'}
          readOnly
          className="w-full px-2 py-1 border border-gray-300 rounded bg-green-50 cursor-not-allowed font-semibold text-green-700 text-sm"
          title="Lead Cost = Lead Charges ÷ Lead Factor"
        />
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-28">
        <input
          type="number"
          value={item.ssrRate || ''}
          onChange={(e) => handleCellEdit(item.id, 'ssrRate', e.target.value)}
          onFocus={() => setEditingCell({ id: item.id, field: 'ssrRate' })}
          className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500 bg-white text-right text-sm"
          placeholder="SSR"
          step="0.01"
        />
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-28">
        <input
          type="number"
          value={item.currentRate || 0}
          onChange={(e) => handleCellEdit(item.id, 'currentRate', e.target.value)}
          onFocus={() => setEditingCell({ id: item.id, field: 'currentRate' })}
          className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500 bg-white text-right text-sm"
          placeholder="0"
          step="0.01"
        />
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-28">
        <input
          type="text"
          value={item.diffInRate || (item.ssrRate || 0)}
          readOnly
          className="w-full px-2 py-1 border border-gray-300 rounded bg-gray-100 cursor-not-allowed text-right text-sm"
          title="Difference = SSR Rate - Current Rate"
        />
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-24">
        {renderEditableCell(item, 'rateUnit', item.rateUnit)}
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 border-r w-32">
        {renderEditableCell(item, 'remarks', item.remarks)}
      </td>
      <td className="px-3 py-3 text-sm text-gray-900 w-24">
  <div className="flex items-center gap-1">
    {/* Save Icon - only show if not saved and has required data */}
    {(!item.isSaved && item.materialName && item.source && item.leadInKm > 0) && (
      <button
        onClick={() => saveIndividualRow(item.id)}
        disabled={savingRows.has(item.id)}
        className={`p-1 rounded ${
          savingRows.has(item.id) 
            ? 'text-gray-400 cursor-not-allowed' 
            : 'text-blue-600 hover:text-blue-800 hover:bg-blue-100'
        }`}
        title="Save row to database"
      >
        {savingRows.has(item.id) ? (
          <Loader className="animate-spin" size={14} />
        ) : (
          <Save size={14} />
        )}
      </button>
    )}
    
    {/* Edit Icon - show for saved rows when not in edit mode */}
    {(item.isSaved && item.apiId && editingRowId !== item.id) && (
      <button
        onClick={() => enableEditMode(item.id)}
        className="text-orange-600 hover:text-orange-800 hover:bg-orange-100 p-1 rounded"
        title="Edit saved row"
      >
        <Edit size={14} />
      </button>
    )}
    
    {/* Update Icon - show when in edit mode */}
    {(editingRowId === item.id) && (
      <button
        onClick={() => saveUpdatedRow(item.id)}
        disabled={updatingRows.has(item.id)}
        className={`p-1 rounded ${
          updatingRows.has(item.id) 
            ? 'text-gray-400 cursor-not-allowed' 
            : 'text-green-600 hover:text-green-800 hover:bg-green-100'
        }`}
        title="Save changes"
      >
        {updatingRows.has(item.id) ? (
          <Loader className="animate-spin" size={14} />
        ) : (
          <Check size={14} />
        )}
      </button>
    )}
    
    {/* Cancel Edit Icon - show when in edit mode */}
    {(editingRowId === item.id) && (
      <button
        onClick={() => cancelEdit(item.id)}
        className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 p-1 rounded"
        title="Cancel edit"
      >
        <X size={14} />
      </button>
    )}
    
    {/* Saved Indicator */}
    {(item.isSaved && editingRowId !== item.id) && (
      <div className="p-1 text-green-600" title="Saved to database">
        <Check size={14} />
      </div>
    )}
    
    {/* Delete Icon */}
    <button
      onClick={() => deleteRow(item.id)}
      className="text-red-600 hover:text-red-800 hover:bg-red-100 p-1 rounded"
      title="Delete row"
    >
      <Trash2 size={14} />
    </button>
  </div>
</td>
    </tr>
  ))}
</tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">
                {rowsPerPage} rows
              </span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
              >
                ⏮
              </button>
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
              >
                ◀
              </button>
              <span className="text-sm text-gray-700">
                {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
              >
                ▶
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
              >
                ⏭
              </button>
            </div>
          </div>
        </div>

        {/* Auto-Generated Query Chart */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
  <div className="p-4 border-b border-gray-200">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-gray-900">Material Source Query Chart</h3>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">
          {locationMappings.size} locations mapped
        </span>
        <button
          onClick={() => {
            generateQueryChart();
            addNotification('Query chart regenerated', 'success');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm flex items-center gap-1"
        >
          <RotateCcw size={14} />
          Refresh
        </button>
      </div>
    </div>
  </div>
            
            {/* Toolbar */}
             <div className="p-4 border-b border-gray-200">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {/* <div className="flex items-center gap-1 bg-gray-100 rounded p-1">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setSelectedTool(tool.id)}
              className={`p-2 rounded hover:bg-gray-200 ${
                selectedTool === tool.id ? 'bg-blue-500 text-white' : 'text-gray-700'
              }`}
              title={tool.label}
            >
              <tool.icon size={16} />
            </button>
          ))}
        </div>
         */}
        <div className="flex items-center gap-2 ml-4">
          <button
            onClick={clearCanvas}
            className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
            title="Clear & Regenerate"
          >
            <Trash2 size={16} />
          </button>
          {/* <button
            onClick={() => setShowGrid(!showGrid)}
            className={`p-2 rounded hover:bg-gray-200 ${
              showGrid ? 'bg-blue-500 text-white' : 'text-gray-700'
            }`}
            title="Toggle Grid"
          >
            <Grid size={16} />
          </button> */}
        </div>
      </div>
                
                
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-700">Zoom:</span>
          <select
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="border border-gray-300 rounded px-2 py-1 text-sm"
          >
            <option value={50}>50%</option>
            <option value={75}>75%</option>
            <option value={100}>100%</option>
            <option value={125}>125%</option>
            <option value={150}>150%</option>
          </select>
        </div>
        <button
          onClick={() => addNotification('Chart saved successfully', 'success')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <Save size={16} />
          Save
        </button>
      </div>
    </div>
  </div>
            
            {/* Canvas Area */}
            <div className="p-4">
    <div className="relative border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        width={1000}
        height={600}
        className="w-full cursor-crosshair"
        style={{ 
          transform: `scale(${zoom / 100})`, 
          transformOrigin: 'top left',
          maxHeight: '600px'
        }}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
      
      {showGrid && (
        <div className="absolute inset-0 pointer-events-none">
          <svg width="100%" height="100%" className="opacity-20">
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ccc" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
      )}
    </div>
  </div>
</div>
        

      
        

        
       
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
  <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
    {notifications.map(notification => (
      <div
        key={notification.id}
        className={`p-4 rounded-lg shadow-lg ${notification.bgColor || 'bg-blue-500'} text-white transform transition-all duration-300 ease-in-out`}
      >
        <div className="flex items-start gap-3">
          <span className="text-lg font-bold flex-shrink-0">
            {notification.icon}
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium">{notification.message}</p>
            {notification.type === 'error' && (
              <p className="text-xs mt-1 opacity-90">
                Please check your network connection and try again.
              </p>
            )}
          </div>
          <button
            onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
            className="text-white hover:text-gray-200 flex-shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    ))}
  </div>
)}

    </div>
  );
};

export default LeadChargesManagement;