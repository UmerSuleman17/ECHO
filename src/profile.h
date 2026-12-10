#ifndef PROFILE_H
#define PROFILE_H

#include "common.h"

int  findProfileIndex(const Profile profiles[], int count, int id);
int  countActiveProfiles(const Profile profiles[], int count);
int  createProfile(Profile profiles[], int& count);
void listProfiles(const Profile profiles[], int count);
int  selectProfile(const Profile profiles[], int count);
void updateProfile(Profile profiles[], int count);
void deleteProfile(Profile profiles[], int count);
void seedDefaultProfiles(Profile profiles[], int& count);
void applyStateChange(Profile& p, int dFear, int dStress, int dEnergy, int dExperience = 0);

#endif
