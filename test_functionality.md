# 🧪 Digital Key Management System - Functionality Test Guide

## ✅ **Test Checklist**

### **1. Delete Functionality** 🗑️
- [ ] Click "Delete" button on any key card
- [ ] Verify enhanced delete dialog appears with:
  - ⚠️ Warning icon and red styling
  - Key name display
  - "DELETE" confirmation text input
  - Disabled delete button until "DELETE" is typed
- [ ] Type "DELETE" in the confirmation field
- [ ] Click "Delete Key" button
- [ ] Verify loading spinner appears
- [ ] Confirm page refreshes and key is removed from list

### **2. Verify Button** ✅
- [ ] Click "Verify" button on any key card
- [ ] Verify button shows loading spinner during verification
- [ ] Check for success message: "✅ Signature verified successfully!"
- [ ] Confirm message disappears after 3 seconds
- [ ] Test with different keys to ensure consistency

### **3. Show Key Button** 👁️
- [ ] Click "Show Key" button on any key card
- [ ] Verify loading spinner appears during decryption
- [ ] Confirm decrypted key data is displayed
- [ ] Check "Hide Key" button appears when key is shown
- [ ] Verify key data is hidden when "Hide Key" is clicked

### **4. Edit Button** ✏️
- [ ] Click "Edit" button on any key card
- [ ] Verify edit form opens with pre-filled data
- [ ] Modify key name, description, or metadata
- [ ] Click "Update Key" button
- [ ] Confirm success and return to key list
- [ ] Verify changes are reflected in the key card

### **5. Create New Key** ➕
- [ ] Click "Create Your First Key" or "+" button
- [ ] Verify create form opens
- [ ] Test "Load Mock Data Templates" button
- [ ] Select different templates and verify form population
- [ ] Create a new key with custom data
- [ ] Confirm key appears in the list

### **6. Encryption Guide** 📚
- [ ] Click "How It Works" button in header
- [ ] Verify animated encryption guide loads
- [ ] Test "Start Animation" button for auto-play
- [ ] Click individual step buttons (1-6)
- [ ] Verify smooth animations and transitions
- [ ] Check step details and technical information
- [ ] Use "Next Step" button to advance manually

### **7. Navigation** 🧭
- [ ] Test "Back to Keys" button from any page
- [ ] Verify header navigation works correctly
- [ ] Check responsive design on different screen sizes
- [ ] Confirm footer stays at bottom of page

### **8. Mock Data** 🎭
- [ ] Run `task db:mock-data` to create sample keys
- [ ] Verify 6 different key types are created
- [ ] Test all functionality with mock data
- [ ] Confirm different key types display correctly

## 🔧 **Technical Verification**

### **API Endpoints**
```bash
# Health check
curl http://localhost:8000/health

# List keys
curl http://localhost:8000/api/v1/keys

# Get specific key
curl http://localhost:8000/api/v1/keys/{key-id}

# Decrypt key
curl -X POST http://localhost:8000/api/v1/keys/{key-id}/decrypt

# Verify signature
curl -X POST http://localhost:8000/api/v1/keys/{key-id}/verify

# Update key
curl -X PUT http://localhost:8000/api/v1/keys/{key-id} \
  -H "Content-Type: application/json" \
  -d '{"description": "Updated description"}'

# Delete key
curl -X DELETE http://localhost:8000/api/v1/keys/{key-id}
```

### **Frontend URLs**
- **Main App**: http://localhost:5175
- **Key List**: Default view
- **Create Form**: Click "Create Your First Key"
- **Edit Form**: Click "Edit" on any key
- **Encryption Guide**: Click "How It Works"

## 🎯 **Expected Results**

### **Delete Functionality**
- ✅ Enhanced confirmation dialog with safety measures
- ✅ Page refreshes after successful deletion
- ✅ Proper error handling for failed deletions
- ✅ Loading states and user feedback

### **Verify Button**
- ✅ Visual feedback during verification process
- ✅ Clear success/error messages
- ✅ Auto-hiding messages after 3 seconds
- ✅ Proper API integration

### **Encryption Guide**
- ✅ Smooth animations between steps
- ✅ Interactive step navigation
- ✅ Auto-play functionality
- ✅ Educational content with technical details
- ✅ Responsive design

### **Overall UX**
- ✅ Consistent styling and branding
- ✅ Intuitive navigation
- ✅ Proper loading states
- ✅ Error handling and user feedback
- ✅ Mobile-responsive design

## 🚀 **Quick Test Commands**

```bash
# Start all services
task db:start
task backend:dev &
task frontend:dev &

# Create mock data
task db:mock-data

# Check health
task health

# Open browser
open http://localhost:5175
```

## 📝 **Notes**
- All buttons should provide immediate visual feedback
- Loading states should be clear and informative
- Error messages should be user-friendly
- The application should work smoothly on all modern browsers
- Responsive design should work on mobile devices
