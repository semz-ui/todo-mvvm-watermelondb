import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  TextInput,
  SafeAreaView,
} from 'react-native';

interface Country {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
}

const COUNTRIES: Country[] = [
  { code: 'ng', name: 'Nigeria', flag: '🇳🇬', dialCode: '+234' },
  { code: 'us', name: 'United States', flag: '🇺🇸', dialCode: '+1' },
  { code: 'gb', name: 'United Kingdom', flag: '🇬🇧', dialCode: '+44' },
  { code: 'ca', name: 'Canada', flag: '🇨🇦', dialCode: '+1' },
  { code: 'gh', name: 'Ghana', flag: '🇬🇭', dialCode: '+233' },
  { code: 'ke', name: 'Kenya', flag: '🇰🇪', dialCode: '+254' },
  { code: 'za', name: 'South Africa', flag: '🇿🇦', dialCode: '+27' },
  { code: 'in', name: 'India', flag: '🇮🇳', dialCode: '+91' },
  { code: 'de', name: 'Germany', flag: '🇩🇪', dialCode: '+49' },
  { code: 'fr', name: 'France', flag: '🇫🇷', dialCode: '+33' },
  { code: 'it', name: 'Italy', flag: '🇮🇹', dialCode: '+39' },
  { code: 'es', name: 'Spain', flag: '🇪🇸', dialCode: '+34' },
  { code: 'br', name: 'Brazil', flag: '🇧🇷', dialCode: '+55' },
  { code: 'mx', name: 'Mexico', flag: '🇲🇽', dialCode: '+52' },
  { code: 'au', name: 'Australia', flag: '🇦🇺', dialCode: '+61' },
  { code: 'jp', name: 'Japan', flag: '🇯🇵', dialCode: '+81' },
  { code: 'cn', name: 'China', flag: '🇨🇳', dialCode: '+86' },
  { code: 'ae', name: 'United Arab Emirates', flag: '🇦🇪', dialCode: '+971' },
  { code: 'sg', name: 'Singapore', flag: '🇸🇬', dialCode: '+65' },
  { code: 'eg', name: 'Egypt', flag: '🇪🇬', dialCode: '+20' },
];

interface CountryPickerProps {
  selectedCode: string;
  onSelect: (countryCode: string) => void;
}

export function CountryPicker({ selectedCode, onSelect }: CountryPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedCountry = COUNTRIES.find(c => c.code === selectedCode) || COUNTRIES[0];

  const filteredCountries = COUNTRIES.filter(
    country =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.dialCode.includes(searchQuery)
  );

  const handleSelect = (country: Country) => {
    onSelect(country.code);
    setModalVisible(false);
    setSearchQuery('');
  };

  const renderCountryItem = ({ item }: { item: Country }) => (
    <TouchableOpacity
      style={[
        styles.countryItem,
        item.code === selectedCode && styles.countryItemSelected,
      ]}
      onPress={() => handleSelect(item)}
    >
      <Text style={styles.flag}>{item.flag}</Text>
      <View style={styles.countryInfo}>
        <Text style={styles.countryName}>{item.name}</Text>
        <Text style={styles.dialCode}>{item.dialCode}</Text>
      </View>
      {item.code === selectedCode && (
        <Text style={styles.checkmark}>✓</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity
        style={styles.selector}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.selectedFlag}>{selectedCountry.flag}</Text>
        <Text style={styles.dropdownIcon}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Country</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setModalVisible(false);
                setSearchQuery('');
              }}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search country..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCorrect={false}
            />
          </View>

          <FlatList
            data={filteredCountries}
            keyExtractor={item => item.code}
            renderItem={renderCountryItem}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  selector: {
    width: 70,
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  selectedFlag: {
    fontSize: 24,
  },
  dropdownIcon: {
    fontSize: 10,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  countryItemSelected: {
    backgroundColor: '#f0f7ff',
  },
  flag: {
    fontSize: 28,
    marginRight: 14,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 16,
    color: '#1a1a1a',
    marginBottom: 2,
  },
  dialCode: {
    fontSize: 14,
    color: '#666',
  },
  checkmark: {
    fontSize: 18,
    color: '#3b82f6',
    fontWeight: '600',
  },
});
